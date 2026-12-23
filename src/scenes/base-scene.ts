import * as Phaser from 'phaser';
import { m000 } from '../../missions/m000/definition';
import { TERMINAL, assign, describeAssignment, nearTerminal } from '../core/assignment';
import { COLS, PLAYER_HALF, ROOMS, ROWS, SPAWN, TILE, isWall, move } from '../core/base';

type KeyName = 'W' | 'A' | 'S' | 'D' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'E' | 'ESC';

export class BaseScene extends Phaser.Scene {
  private keys!: Record<KeyName, Phaser.Input.Keyboard.Key>;
  private player!: Phaser.GameObjects.Rectangle;
  private prompt!: Phaser.GameObjects.Text;
  private panel!: Phaser.GameObjects.Text;
  private assignedId: string | null = null; // not saved until US-007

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
    this.player = this.add.rectangle(SPAWN.x, SPAWN.y, PLAYER_HALF * 2, PLAYER_HALF * 2, 0xd9a441);
    const style = { fontFamily: 'monospace', fontSize: '16px', color: '#d7f5e8', backgroundColor: '#101418' };
    this.prompt = this.add
      .text(TERMINAL.x, TERMINAL.y + TILE, 'E: Assignment Terminal', { ...style, padding: { x: 6, y: 4 } })
      .setOrigin(0.5, 0)
      .setVisible(false);
    this.panel = this.add
      .text(480, 270, '', { ...style, padding: { x: 24, y: 20 }, wordWrap: { width: 500 } })
      .setOrigin(0.5)
      .setVisible(false);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,ESC') as typeof this.keys;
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

    const near = nearTerminal(this.player);
    this.prompt.setVisible(near);
    if (near && use) {
      const mission = assign([m000], this.assignedId);
      this.assignedId = mission?.id ?? null;
      this.panel.setText(`${describeAssignment(mission)}\n\nE / Esc: close`).setVisible(true);
      this.prompt.setVisible(false);
    }
  }
}
