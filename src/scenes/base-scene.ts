import * as Phaser from 'phaser';
import { trainingRoom } from '../../missions/m000';
import { GATE, TERMINAL, assign, describeAssignment, nearGate, nearTerminal } from '../core/assignment';
import { COLS, PLAYER_HALF, ROOMS, ROWS, SPAWN, TILE, isWall, move } from '../core/base';
import type { MissionResult } from '../core/mission';
import { EMPTY_BOARD, applyResult, describeResult, startRun } from '../core/run';

type KeyName = 'W' | 'A' | 'S' | 'D' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'E' | 'ESC';

const MISSIONS = [trainingRoom];

export class BaseScene extends Phaser.Scene {
  private keys!: Record<KeyName, Phaser.Input.Keyboard.Key>;
  private player!: Phaser.GameObjects.Rectangle;
  private prompt!: Phaser.GameObjects.Text;
  private panel!: Phaser.GameObjects.Text;
  private board = EMPTY_BOARD; // not saved until US-007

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
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,ESC') as typeof this.keys;
    // Keys released while asleep would otherwise stay held.
    this.events.on(Phaser.Scenes.Events.WAKE, () => this.input.keyboard!.resetKeys());
  }

  update(_time: number, deltaMs: number) {
    const k = this.keys;
    const use = Phaser.Input.Keyboard.JustDown(k.E);
    const close = Phaser.Input.Keyboard.JustDown(k.ESC);
    if (this.panel.visible) {
      if (use || close) this.panel.setVisible(false);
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
      const mission = MISSIONS.find((m) => m.definition.id === this.board.assignedId);
      const label = mission ? `E: Enter ${mission.definition.code}` : 'No assignment. Check the terminal.';
      this.showPrompt(label, GATE.x, GATE.y - TILE);
      if (use && mission) this.enter(mission);
    } else {
      this.prompt.setVisible(false);
    }
  }

  private showPrompt(text: string, x: number, y: number) {
    this.prompt.setText(text).setPosition(x, y).setVisible(true);
  }

  private showPanel(text: string) {
    this.panel.setText(`${text}\n\nE / Esc: close`).setVisible(true);
    this.prompt.setVisible(false);
  }

  private openTerminal() {
    const pool = MISSIONS.map((m) => m.definition);
    const mission = assign(pool, this.board.assignedId, this.board.completedIds);
    this.board = { ...this.board, assignedId: mission?.id ?? null };
    this.showPanel(describeAssignment(mission));
  }

  private enter(mission: (typeof MISSIONS)[number]) {
    this.prompt.setVisible(false);
    this.scene.sleep();
    startRun(mission, this.game, (result: MissionResult) => {
      this.board = applyResult(this.board, mission.definition.id, result);
      this.scene.wake();
      this.showPanel(describeResult(result));
    });
  }
}
