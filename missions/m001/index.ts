import * as Phaser from 'phaser';
import { COLS, PLAYER_HALF, ROWS, TILE } from '../../src/core/base';
import type { MissionHost, MissionModule } from '../../src/core/mission';
import { m001 } from './definition';
import * as L from './logic';

const KEY = 'm001';

class Motel extends Phaser.Scene {
  private tiles: Phaser.GameObjects.Rectangle[] = [];
  private marks = new Map<string, Phaser.GameObjects.Text>();
  private player!: Phaser.GameObjects.Rectangle;
  private prompt!: Phaser.GameObjects.Text;
  private note!: Phaser.GameObjects.Text;
  private keys!: Record<'W' | 'A' | 'S' | 'D' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT', Phaser.Input.Keyboard.Key>;
  private menu: 'none' | 'car' | 'confirm' = 'none';
  private sinceSave = 0;

  constructor(private readonly host: MissionHost, private readonly state: L.State) {
    super(KEY);
  }

  create() {
    for (let row = 0; row < ROWS; row++)
      for (let col = 0; col < COLS; col++)
        this.tiles.push(this.add.rectangle(col * TILE, row * TILE, TILE, TILE, 0).setOrigin(0));
    const label = (x: number, y: number, value: string, color: string) =>
      this.add.text(x, y, value, { fontFamily: 'monospace', fontSize: '12px', color }).setOrigin(0.5);
    for (const [id, d] of Object.entries(L.DOORS))
      this.marks.set(id, label((d.col + 0.5) * TILE, (d.row + 0.5) * TILE, id === 'office' ? 'OFF' : id.slice(1), '#f0d9b5'));
    for (const [id, s] of Object.entries(L.SPOTS)) this.marks.set(id, label(s.x, s.y, s.label, '#9fd8c8'));
    this.player = this.add.rectangle(0, 0, PLAYER_HALF * 2, PLAYER_HALF * 2, 0xd9a441);
    const style = { fontFamily: 'monospace', fontSize: '15px', color: '#d7f5e8', backgroundColor: '#101418', padding: { x: 8, y: 5 } };
    this.prompt = this.add.text(480, 462, '', style).setOrigin(0.5);
    this.note = this.add.text(480, 510, '', { ...style, wordWrap: { width: 900 }, align: 'center' }).setOrigin(0.5);
    this.say('AF-001. The car is your way out.    WASD: move   E: interact   J: journal');
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT') as typeof this.keys;
    const on = (key: string, run: () => void) =>
      kb.on(`keydown-${key}`, (e: KeyboardEvent) => void (e.repeat || run()));
    on('E', () => this.use());
    on('ESC', () => this.closeMenu());
    on('ONE', () => this.menu === 'car' && this.host.finish({ kind: 'exited' }));
    on('TWO', () => this.askEnd());
    on('Y', () => this.end());
  }

  update(_time: number, delta: number) {
    const k = this.keys;
    const s = this.state;
    const ms = Math.min(delta, 50);
    const still = this.menu !== 'none';
    const dx = still ? 0 : Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
    const dy = still ? 0 : Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
    const before = { ...s.knocks };
    const started = L.step(s, dx, dy, ms);
    for (const id of started) this.knock(id);
    for (const id of ['r3', 'r7', 'r12'] as const) {
      const was = before[id];
      const now = s.knocks[id];
      if (L.handleMoving(now) && !L.handleMoving(was)) this.say(`The handle of ${L.DOORS[id]!.label} is moving.`);
      if (L.handleMoving(was) && now === L.HANDLE_STOPS) this.say('The handle stops.');
    }
    this.sinceSave += ms;
    if (started.length || this.sinceSave > 1000) {
      this.sinceSave = 0;
      this.host.requestAutosave();
    }
    this.draw();
  }

  private draw() {
    const s = this.state;
    this.player.setPosition(s.x, s.y);
    const flicker = Math.sin(s.elapsed / 90) * Math.sin(s.elapsed / 370) > 0.6 ? 0.1 : 0;
    this.tiles.forEach((tile, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const door = Object.values(L.DOORS).some((d) => d.col === col && d.row === row);
      const dist = Math.hypot((col + 0.5) * TILE - s.x, (row + 0.5) * TILE - s.y) / TILE;
      const light = Phaser.Math.Clamp(1.3 - dist / 6 - flicker, 0.12, 1);
      tile.setFillStyle(!L.isWall(s, col, row) ? 0x8d9a9c : door ? 0x6b4f35 : 0x222a31).setAlpha(light);
    });
    for (const [id, mark] of this.marks) {
      const moving = L.handleMoving(s.knocks[id as L.Marked]);
      mark.setVisible(!s.found.includes(id) || id === 'guestbook');
      mark.setAlpha(Math.hypot(mark.x - s.x, mark.y - s.y) < 6 * TILE ? 1 : 0.2);
      // The handle sign: the door number jitters.
      const d = L.DOORS[id];
      if (d) mark.setX((d.col + 0.5) * TILE + (moving ? Math.sin(s.elapsed / 40) * 4 : 0));
    }
    const t = L.target(s);
    this.prompt.setText(t && this.menu === 'none' ? `E: ${t.label}` : '').setVisible(!!t && this.menu === 'none');
  }

  private say(text: string) {
    this.note.setText(text).setVisible(text !== '');
  }

  private knock(id: L.Marked) {
    this.say(`Knock. Knock. Knock. From inside ${L.DOORS[id]!.label}.`);
    const ctx = (this.sound as unknown as { context?: AudioContext }).context;
    if (!ctx) return;
    for (const delay of [0, 0.8, 1.6]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const when = ctx.currentTime + delay;
      osc.frequency.value = 90;
      gain.gain.setValueAtTime(0.5, when);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(when);
      osc.stop(when + 0.2);
    }
  }

  private use() {
    if (this.menu !== 'none') return;
    const out = L.interact(this.state);
    if (!out) return;
    if (out.dead) return this.host.finish({ kind: 'dead', cause: out.dead });
    if (out.car) {
      this.menu = 'car';
      return this.say('1: Return to base (suspend)    2: End assignment    Esc: stay');
    }
    this.say(out.message);
    if (out.clue) this.host.addClue(out.clue);
    for (const id of out.objectives ?? []) this.host.completeObjective(id);
    this.host.requestAutosave();
  }

  private closeMenu() {
    if (this.menu === 'none') return;
    this.menu = 'none';
    this.say('');
  }

  private askEnd() {
    if (this.menu !== 'car') return;
    const end = L.ending(this.state);
    if (!end) return this.say('You have not signed the guest book yet.    1: Return to base    Esc: stay');
    this.menu = 'confirm';
    this.say(
      `${end.completed ? 'End the assignment with the registry?' : 'End without the registry? The mission will FAIL.'}    Y: confirm    Esc: stay`,
    );
  }

  private end() {
    const end = this.menu === 'confirm' ? L.ending(this.state) : null;
    if (!end) return;
    for (const id of end.objectives) this.host.completeObjective(id);
    this.host.finish(end.completed ? { kind: 'completed' } : { kind: 'failed', reason: 'you left without the registry' });
  }
}

export const motel: MissionModule<Phaser.Game> = {
  definition: m001,
  canLoad: (snapshot) => snapshot.missionVersion === m001.version,
  create(game, context, host) {
    const saved = context.snapshot?.state as unknown as L.State | undefined;
    const state: L.State = saved ? structuredClone(saved) : L.newState();
    return {
      start: () => void game.scene.add(KEY, new Motel(host, state), true),
      useItem: () => false,
      saveState: () => structuredClone(state) as unknown as Record<string, never>,
      destroy: () => void game.scene.remove(KEY),
    };
  },
};
