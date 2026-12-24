import * as Phaser from 'phaser';
import { trainingRoom } from '../../missions/m000';
import { GATE, TERMINAL, assign, describeAssignment, nearGate, nearTerminal } from '../core/assignment';
import { COLS, PLAYER_HALF, ROOMS, ROWS, SPAWN, TILE, isWall, move } from '../core/base';
import { EMPTY_BOARD, applyResult, checkSuspended, describeResult, reject, startRun } from '../core/run';

type KeyName = 'W' | 'A' | 'S' | 'D' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'E' | 'R' | 'ESC';
/** What R does in the open panel. */
type RejectStep = 'none' | 'offer' | 'confirm';

const MISSIONS = [trainingRoom];
const FOOTERS: Record<RejectStep, string> = {
  none: 'E / Esc: close',
  offer: 'R: reject    E / Esc: close',
  confirm: 'R: confirm reject    E / Esc: keep it',
};

export class BaseScene extends Phaser.Scene {
  private keys!: Record<KeyName, Phaser.Input.Keyboard.Key>;
  private player!: Phaser.GameObjects.Rectangle;
  private prompt!: Phaser.GameObjects.Text;
  private panel!: Phaser.GameObjects.Text;
  private board = EMPTY_BOARD; // not saved until US-007
  private rejectStep: RejectStep = 'none';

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
    this.player = this.add.rectangle(SPAWN.x, SPAWN.y, PLAYER_HALF * 2, PLAYER_HALF * 2, 0xd9a441);
    const style = { fontFamily: 'monospace', fontSize: '16px', color: '#d7f5e8', backgroundColor: '#101418' };
    this.prompt = this.add.text(0, 0, '', { ...style, padding: { x: 6, y: 4 } }).setOrigin(0.5).setVisible(false);
    this.panel = this.add
      .text(480, 270, '', { ...style, padding: { x: 24, y: 20 }, wordWrap: { width: 500 } })
      .setOrigin(0.5)
      .setVisible(false);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,R,ESC') as typeof this.keys;
    // Keys released while asleep would otherwise stay held.
    this.events.on(Phaser.Scenes.Events.WAKE, () => this.input.keyboard!.resetKeys());
  }

  update(_time: number, deltaMs: number) {
    const k = this.keys;
    const use = Phaser.Input.Keyboard.JustDown(k.E);
    const close = Phaser.Input.Keyboard.JustDown(k.ESC);
    const refuse = Phaser.Input.Keyboard.JustDown(k.R);
    if (this.panel.visible) {
      if (use || close) this.panel.setVisible(false);
      else if (refuse) this.rejectAssigned();
      return; // the player stands still while reading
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
    } else {
      this.prompt.setVisible(false);
    }
  }

  private assigned() {
    return MISSIONS.find((m) => m.definition.id === this.board.assignedId);
  }

  private showPrompt(text: string, x: number, y: number) {
    this.prompt.setText(text).setPosition(x, y).setVisible(true);
  }

  private showPanel(text: string, rejectStep: RejectStep = 'none') {
    this.rejectStep = rejectStep;
    this.panel.setText(`${text}\n\n${FOOTERS[rejectStep]}`).setVisible(true);
    this.prompt.setVisible(false);
  }

  /** Shows why a suspended mission changed, if it did. */
  private reportSuspended(mission: (typeof MISSIONS)[number]): boolean {
    const { board, notice } = checkSuspended(this.board, mission);
    this.board = board;
    if (notice) this.showPanel(notice);
    return notice !== null;
  }

  private openTerminal() {
    const current = this.assigned();
    if (current && this.reportSuspended(current)) return;
    const pool = MISSIONS.map((m) => m.definition);
    const mission = assign(pool, this.board.assignedId, this.board.completedIds);
    this.board = { ...this.board, assignedId: mission?.id ?? null };
    this.showPanel(
      describeAssignment(mission, this.board.suspended !== null),
      mission?.rejectable ? 'offer' : 'none',
    );
  }

  private rejectAssigned() {
    const mission = this.assigned();
    if (this.rejectStep === 'none' || !mission) return;
    const { id, code } = mission.definition;
    const hadMap = this.board.suspended !== null;
    if (hadMap && this.rejectStep === 'offer') {
      this.showPanel(`Reject ${code}?\nIts saved map will be deleted.`, 'confirm');
      return;
    }
    const pool = MISSIONS.map((m) => m.definition);
    const board = reject(this.board, pool);
    if (!board) return;
    this.board = board;
    const next = pool.find((m) => m.id === board.assignedId) ?? null;
    const lines = [`Rejected ${code}.${hadMap ? ' Its saved map was deleted.' : ''}`];
    if (next?.id === id) lines.push('It is the only mission available, so it was drawn again.');
    this.showPanel(`${lines.join('\n')}\n\n${describeAssignment(next)}`);
  }

  private enter(mission: (typeof MISSIONS)[number]) {
    if (this.reportSuspended(mission)) return;
    this.prompt.setVisible(false);
    this.scene.sleep();
    startRun(mission, this.game, this.board.suspended, (result, suspended) => {
      this.board = applyResult(this.board, mission.definition.id, result, suspended);
      this.scene.wake();
      this.showPanel(describeResult(result));
    });
  }
}
