import * as Phaser from 'phaser';
import { COLS, PLAYER_HALF, ROOMS, ROWS, SPAWN, TILE, isWall, move } from '../core/base';

type KeyName = 'W' | 'A' | 'S' | 'D' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export class BaseScene extends Phaser.Scene {
  private keys!: Record<KeyName, Phaser.Input.Keyboard.Key>;
  private player!: Phaser.GameObjects.Rectangle;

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
    this.player = this.add.rectangle(SPAWN.x, SPAWN.y, PLAYER_HALF * 2, PLAYER_HALF * 2, 0xd9a441);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT') as typeof this.keys;
  }

  update(_time: number, deltaMs: number) {
    const k = this.keys;
    const dirX = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
    const dirY = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
    // Cap the step so a stalled tab does not cause a jump.
    const next = move(this.player, dirX, dirY, Math.min(deltaMs, 50) / 1000);
    this.player.setPosition(next.x, next.y);
  }
}
