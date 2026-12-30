import * as Phaser from 'phaser';
import { trainingRoom } from '../../missions/m000';
import { DESK, GATE, TERMINAL, assign, describeAssignment, nearDesk, nearGate, nearTerminal } from '../core/assignment';
import { COLS, PLAYER_HALF, ROOMS, ROWS, SPAWN, TILE, isWall, move } from '../core/base';
import { CAPACITY, buy, count, forSale, inStorage, settle, stow, take, weight, type Change, type Item, type Player } from '../core/inventory';
import { applyResult, checkSuspended, describeResult, reject, startRun, type Board } from '../core/run';
import { browserStore, loadSave, newSave, parseSave, reconcile, serializeSave, writeSave, type SaveData } from '../core/save';
import { addClue, databaseEntries, discover, journalEntries, type Records } from '../core/records';
import { DATABASE, JOURNAL, SHOP, STORAGE, nearDatabase, nearJournal, nearShop, nearStorage } from '../core/supply';
import { ItemPanel, type ItemView } from './item-panel';
import { JOURNAL_OVERLAY, JournalOverlay } from './journal-overlay';
import { downloadText, pickText } from './save-file';

type KeyName =
  | 'W' | 'A' | 'S' | 'D' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'E' | 'R' | 'F' | 'X' | 'I' | 'ESC'
  | 'ENTER' | 'SPACE' | 'Q' | 'N';
/** Which extra keys the open panel accepts. */
type PanelMode = 'none' | 'offer' | 'confirm' | 'desk' | 'import' | 'reset';

const MISSIONS = [trainingRoom];
const reason = (c: Change) => (c.ok ? '' : c.reason);
const FOOTERS: Record<PanelMode, string> = {
  none: 'E / Esc: close',
  offer: 'R: reject    E / Esc: close',
  confirm: 'R: confirm reject    E / Esc: keep it',
  desk: 'F: save now    X: export    I: import    N: new game    E / Esc: close',
  import: 'I: replace my progress    E / Esc: cancel',
  reset: 'N: erase and start over    E / Esc: cancel',
};

export class BaseScene extends Phaser.Scene {
  private keys!: Record<KeyName, Phaser.Input.Keyboard.Key>;
  private player!: Phaser.GameObjects.Rectangle;
  private prompt!: Phaser.GameObjects.Text;
  private panel!: Phaser.GameObjects.Text;
  private hud!: Phaser.GameObjects.Text;
  private readonly store = browserStore();
  private data_!: SaveData;
  private items!: ItemPanel;
  private station: 'shop' | 'storage' | 'journal' | 'database' = 'shop';
  private selected = 0;
  private saveFailed = false;
  private mode: PanelMode = 'none';
  private incoming: SaveData | null = null;
  private resumePending = false;

  constructor() {
    super('base');
  }

  create() {
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const color = isWall(col, row) ? 0x222a31 : 0x8d9a9c;
        this.add.rectangle(col * TILE, row * TILE, TILE, TILE, color).setOrigin(0);
      }
    }
    for (const room of ROOMS) {
      this.add
        .text((room.x + room.w / 2) * TILE, (room.y + 0.6) * TILE, room.name, {
          fontFamily: 'monospace', fontSize: '14px', color: '#101418',
        })
        .setOrigin(0.5);
    }
    this.add.rectangle(TERMINAL.x, TERMINAL.y, TILE, TILE * 0.7, 0x2f6f62);
    this.add.rectangle(GATE.x, GATE.y, TILE * 2, TILE * 0.7, 0x5b4a8a);
    this.add.rectangle(DESK.x, DESK.y, TILE * 1.4, TILE * 0.7, 0x6b4f35);
    this.add.rectangle(SHOP.x, SHOP.y, TILE * 1.4, TILE * 0.7, 0x8a5a2b);
    this.add.rectangle(STORAGE.x, STORAGE.y, TILE * 1.4, TILE * 0.7, 0x3f5a78);
    this.add.rectangle(JOURNAL.x, JOURNAL.y, TILE * 1.4, TILE * 0.7, 0x7a6f4a);
    this.add.rectangle(DATABASE.x, DATABASE.y, TILE * 1.4, TILE * 0.7, 0x4a6f7a);
    this.player = this.add.rectangle(SPAWN.x, SPAWN.y, PLAYER_HALF * 2, PLAYER_HALF * 2, 0xd9a441);
    const style = { fontFamily: 'monospace', fontSize: '16px', color: '#d7f5e8', backgroundColor: '#101418' };
    this.prompt = this.add.text(0, 0, '', { ...style, padding: { x: 6, y: 4 } }).setOrigin(0.5).setVisible(false);
    this.hud = this.add.text(4, 4, '', { ...style, padding: { x: 6, y: 2 } });
    this.panel = this.add
      .text(480, 270, '', { ...style, padding: { x: 24, y: 20 }, wordWrap: { width: 640 } })
      .setOrigin(0.5)
      .setDepth(1)
      .setVisible(false);
    this.keys = this.input.keyboard!.addKeys(
      'W,A,S,D,UP,DOWN,LEFT,RIGHT,E,R,F,X,I,ESC,ENTER,SPACE,Q,N',
    ) as typeof this.keys;
    this.items = new ItemPanel(this);
    // Keys released while asleep would otherwise stay held.
    this.events.on(Phaser.Scenes.Events.WAKE, () => this.input.keyboard!.resetKeys());

    const { data, problem } = loadSave(this.store);
    this.adopt(data);
    if (problem) this.showPanel(problem);
  }

  update(_time: number, deltaMs: number) {
    const k = this.keys;
    const { JustDown } = Phaser.Input.Keyboard;
    const use = JustDown(k.E);
    const close = JustDown(k.ESC);
    const refuse = JustDown(k.R);
    const save = JustDown(k.F);
    const exportKey = JustDown(k.X);
    const importKey = JustDown(k.I);
    const newKey = JustDown(k.N);
    // Read every frame so an old press is not acted on later.
    const up = [JustDown(k.W), JustDown(k.UP)].includes(true);
    const down = [JustDown(k.S), JustDown(k.DOWN)].includes(true);
    const act = [JustDown(k.ENTER), JustDown(k.SPACE)].includes(true);
    const back = JustDown(k.Q);
    if (this.items.visible) {
      if (use || close) this.items.close();
      else if (up) this.select(this.selected - 1);
      else if (down) this.select(this.selected + 1);
      else if (act) this.buyOrCarry();
      else if (back) this.putBack();
      return;
    }
    if (this.panel.visible) {
      if (use || close) this.panel.setVisible(false);
      else if (refuse) this.rejectAssigned();
      else if (this.mode === 'desk' && save) this.manualSave();
      else if (this.mode === 'desk' && exportKey) this.exportSave();
      else if (this.mode === 'desk' && importKey) this.chooseImport();
      else if (this.mode === 'import' && importKey) this.applyImport();
      else if (this.mode === 'desk' && newKey) this.showPanel('Start a new game?\nAll progress will be erased. Export first to keep a copy.', 'reset');
      else if (this.mode === 'reset' && newKey) this.newGame();
      return; // the player stands still while reading
    }
    if (this.resumePending) {
      // The tab closed mid-mission: go straight back in.
      this.resumePending = false;
      const mission = this.assigned();
      if (mission) this.enter(mission);
      return;
    }
    const dirX = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
    const dirY = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
    // Cap the step so a stalled tab does not cause a jump.
    const next = move(this.player, dirX, dirY, Math.min(deltaMs, 50) / 1000);
    this.player.setPosition(next.x, next.y);

    if (nearTerminal(this.player)) {
      this.showPrompt('E: Assignment Terminal', TERMINAL.x, TERMINAL.y + TILE * 1.3);
      if (use) this.openTerminal();
    } else if (nearGate(this.player)) {
      const mission = this.assigned();
      const verb = this.board.suspended ? 'Return to' : 'Enter';
      const label = mission ? `E: ${verb} ${mission.definition.code}` : 'No assignment. Check the terminal.';
      this.showPrompt(label, GATE.x, GATE.y - TILE);
      if (use && mission) this.enter(mission);
    } else if (nearDesk(this.player)) {
      this.showPrompt('E: Desk (save)', DESK.x + TILE, DESK.y - TILE);
      if (use) this.showPanel('Your progress saves automatically.', 'desk');
    } else if (nearJournal(this.player)) {
      this.showPrompt('E: Personal Journal', JOURNAL.x + TILE, JOURNAL.y + TILE * 1.3);
      if (use) this.openItems('journal');
    } else if (nearDatabase(this.player)) {
      this.showPrompt('E: Anomaly Database', DATABASE.x, DATABASE.y + TILE * 1.3);
      if (use) this.openItems('database');
    } else if (nearShop(this.player)) {
      this.showPrompt('E: Supply Department', SHOP.x, SHOP.y + TILE * 1.3);
      if (use) this.openItems('shop');
    } else if (nearStorage(this.player)) {
      this.showPrompt('E: Equipment Storage', STORAGE.x, STORAGE.y + TILE * 1.3);
      if (use) this.openItems('storage');
    } else {
      this.prompt.setVisible(false);
    }
  }

  private get board() {
    return this.data_.board;
  }

  /** Every progress change goes through here, so it is always saved in one write. */
  private commit(board: Board, player: Player = this.data_.player, records: Records = this.data_.records) {
    this.data_ = { ...this.data_, board, player, records, savedAt: Date.now() };
    const ok = writeSave(this.store, this.data_);
    if (!ok && !this.saveFailed) console.warn('Autosave failed');
    this.saveFailed = !ok;
    this.hud.setText(`SP ${player.sp}   Weight ${weight(player.carried)}/${CAPACITY}`);
  }

  private adopt(data: SaveData) {
    this.data_ = data;
    this.commit(reconcile(data.board, MISSIONS.map((m) => m.definition.id)));
    let { records } = this.data_;
    for (const { definition: d } of MISSIONS) {
      if (this.board.completedIds.includes(d.id)) records = discover(records, d.anomalyId, 'recorded');
      else if (this.board.suspended && this.board.assignedId === d.id) records = discover(records, d.anomalyId, 'encountered');
    }
    this.commit(this.board, this.data_.player, records);
    this.resumePending = this.board.suspended?.inside === true;
  }

  private openItems(station: BaseScene['station']) {
    this.station = station;
    this.selected = 0;
    this.prompt.setVisible(false);
    this.showItems();
  }

  private journal() {
    const codes = Object.fromEntries(MISSIONS.map((m) => [m.definition.id, m.definition.code]));
    return journalEntries(this.data_.records, codes);
  }

  private entries() {
    if (this.station === 'journal') return this.journal();
    return this.station === 'database' ? databaseEntries(this.data_.records) : null;
  }

  private listed(): Item[] {
    if (this.entries()) return [];
    return this.station === 'shop' ? forSale(this.data_.player) : inStorage(this.data_.player);
  }

  private select(index: number) {
    const length = (this.entries() ?? this.listed()).length;
    if (!length) return;
    this.selected = (index + length) % length;
    this.showItems();
  }

  private buyOrCarry() {
    const item = this.listed()[this.selected];
    if (!item) return;
    const shop = this.station === 'shop';
    const result = shop ? buy(this.data_.player, item.id) : take(this.data_.player, item.id);
    this.showItems(this.apply(result, shop ? `Bought ${item.name}. It is in storage.` : `Carrying ${item.name}.`));
  }

  private putBack() {
    const item = this.listed()[this.selected];
    if (!item || this.station !== 'storage') return;
    this.showItems(this.apply(stow(this.data_.player, item.id), `Stored ${item.name}.`));
  }

  private showItems(message = '') {
    const entries = this.entries();
    if (entries) {
      const journal = this.station === 'journal';
      this.items.show({
        title: journal ? 'Personal Journal' : 'Anomaly Database',
        status: `${entries.length} entries`,
        rows: entries,
        selected: this.selected,
        empty: journal ? 'No clues recorded yet.' : 'No anomalies encountered yet.',
        detail: entries[this.selected]?.detail,
        actions: [],
        message: '',
        select: (i) => this.select(i),
        close: () => this.items.close(),
      });
      return;
    }
    const { player } = this.data_;
    const shop = this.station === 'shop';
    const list = this.listed();
    this.selected = Math.max(0, Math.min(this.selected, list.length - 1));
    const item = list[this.selected];
    const stored = item ? count(player.storage, item.id) : 0;
    const carried = item ? count(player.carried, item.id) : 0;
    const load = weight(player.carried);
    const view: ItemView = {
      title: shop ? 'Supply Department' : 'Equipment Storage',
      status: shop ? `SP ${player.sp}` : `Carried weight ${load}/${CAPACITY}`,
      rows: list.map((i) => ({
        name: i.name,
        note: shop ? `${i.price} SP` : `stored ${count(player.storage, i.id)} · carried ${count(player.carried, i.id)}`,
      })),
      selected: this.selected,
      empty: 'Nothing here yet.\nBuy equipment from the Supply Department.',
      detail: item && {
        name: item.name,
        category: item.category,
        description: item.description,
        effect: item.effect,
        facts: [
          `Weight ${item.weight}    Price ${item.price} SP`,
          item.stack > 1 ? `Used up on use. Hold up to ${item.stack}.` : 'Permanent. Lost if you die carrying it.',
          `You have: ${stored} stored, ${carried} carried`,
        ],
      },
      actions: !item
        ? []
        : shop
          ? [{ label: 'Buy (Enter)', enabled: buy(player, item.id).ok, run: () => this.buyOrCarry() }]
          : [
              { label: 'Carry (Enter)', enabled: take(player, item.id).ok, run: () => this.buyOrCarry() },
              { label: 'Put back (Q)', enabled: carried > 0, run: () => this.putBack() },
            ],
      // Say why the main action is unavailable.
      message: message || (item ? reason(shop ? buy(player, item.id) : take(player, item.id)) : ''),
      select: (i) => this.select(i),
      close: () => this.items.close(),
    };
    this.items.show(view);
  }

  private apply(result: Change, done: string): string {
    if (!result.ok) return result.reason;
    this.commit(this.board, result.player);
    return done;
  }

  private newGame() {
    this.adopt(newSave(this.data_.playerId));
    this.player.setPosition(SPAWN.x, SPAWN.y);
    this.showPanel('New game started.');
  }

  private manualSave() {
    this.commit(this.board);
    this.showPanel(this.saveFailed ? 'Save FAILED. Export a file to keep your progress.' : 'Saved.', 'desk');
  }

  private exportSave() {
    const day = new Date().toISOString().slice(0, 10);
    downloadText(`anomaly-files-save-${day}.json`, serializeSave(this.data_));
    this.showPanel('Save file downloaded.', 'desk');
  }

  private chooseImport() {
    pickText((text) => {
      this.incoming = parseSave(text);
      if (!this.incoming) return this.showPanel('That file is not a save this version can read.', 'desk');
      const when = new Date(this.incoming.savedAt).toLocaleString();
      this.showPanel(`Load the save from ${when}?\nYour current progress will be replaced.`, 'import');
    });
  }

  private applyImport() {
    if (!this.incoming) return;
    this.adopt(this.incoming);
    this.incoming = null;
    this.showPanel('Save loaded.');
  }

  private assigned() {
    return MISSIONS.find((m) => m.definition.id === this.board.assignedId);
  }

  private showPrompt(text: string, x: number, y: number) {
    this.prompt.setText(text).setPosition(x, y).setVisible(true);
  }

  private showPanel(text: string, mode: PanelMode = 'none') {
    this.mode = mode;
    this.panel.setText(`${text}\n\n${FOOTERS[mode]}`).setVisible(true);
    this.prompt.setVisible(false);
  }

  /** Shows why a suspended mission changed, if it did. */
  private reportSuspended(mission: (typeof MISSIONS)[number]): boolean {
    const { board, notice, failure } = checkSuspended(this.board, mission);
    if (notice) {
      const { player } = this.data_;
      this.commit(board, failure ? settle(player, mission.definition, failure, [], [], true) : player);
      this.showPanel(notice);
    }
    return notice !== null;
  }

  private openTerminal() {
    const current = this.assigned();
    if (current && this.reportSuspended(current)) return;
    const pool = MISSIONS.map((m) => m.definition);
    const mission = assign(pool, this.board.assignedId, this.board.completedIds);
    this.commit({ ...this.board, assignedId: mission?.id ?? null });
    this.showPanel(
      describeAssignment(mission, this.board.suspended !== null),
      mission?.rejectable ? 'offer' : 'none',
    );
  }

  private rejectAssigned() {
    const mission = this.assigned();
    if ((this.mode !== 'offer' && this.mode !== 'confirm') || !mission) return;
    const { id, code } = mission.definition;
    const hadMap = this.board.suspended !== null;
    if (hadMap && this.mode === 'offer') {
      this.showPanel(`Reject ${code}?\nIts saved map will be deleted.`, 'confirm');
      return;
    }
    const pool = MISSIONS.map((m) => m.definition);
    const board = reject(this.board, pool);
    if (!board) return;
    this.commit(board);
    const next = pool.find((m) => m.id === board.assignedId) ?? null;
    const lines = [`Rejected ${code}.${hadMap ? ' Its saved map was deleted.' : ''}`];
    if (next?.id === id) lines.push('It is the only mission available, so it was drawn again.');
    this.showPanel(`${lines.join('\n')}\n\n${describeAssignment(next)}`);
  }

  private enter(mission: (typeof MISSIONS)[number]) {
    if (this.reportSuspended(mission)) return;
    const missing = mission.definition.requiredItemIds.filter((id) => !count(this.data_.player.carried, id));
    if (missing.length && !this.board.suspended?.inside) {
      this.showPanel(`Required equipment not carried: ${missing.join(', ')}`);
      return;
    }
    this.prompt.setVisible(false);
    this.scene.sleep();
    const { id, anomalyId } = mission.definition;
    this.commit(this.board, this.data_.player, discover(this.data_.records, anomalyId, 'encountered'));
    this.game.scene.add(JOURNAL_OVERLAY, new JournalOverlay(() => this.journal()), true);
    startRun(
      mission,
      this.game,
      this.board.suspended,
      (result, suspended, player) => {
        const records = result.kind === 'completed' ? discover(this.data_.records, anomalyId, 'recorded') : this.data_.records;
        this.commit(applyResult(this.board, id, result, suspended), player, records);
        this.game.scene.remove(JOURNAL_OVERLAY);
        this.scene.wake();
        this.showPanel(describeResult(result));
      },
      (suspended, player) => this.commit({ ...this.board, suspended }, player),
      this.data_.player,
      (clue) => this.commit(this.board, this.data_.player, addClue(this.data_.records, { ...clue, missionId: id })),
    );
  }
}
