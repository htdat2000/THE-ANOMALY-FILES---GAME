import * as Phaser from 'phaser';
import type { MissionHost, MissionModule } from '../../src/core/mission';
import { m000 } from './definition';

const KEY = 'm000';

/** Three test buttons, one per result: keys 1, 2, 3. */
class TrainingRoom extends Phaser.Scene {
  constructor(private readonly host: MissionHost) {
    super(KEY);
  }

  create() {
    this.cameras.main.setBackgroundColor('#1b2420');
    const text = [
      'AF-000  Training Room',
      '',
      '1  File the report (complete)',
      '2  Touch the red light (die)',
      '3  Break the seal (fail)',
    ].join('\n');
    this.add
      .text(480, 270, text, { fontFamily: 'monospace', fontSize: '20px', color: '#d7f5e8' })
      .setOrigin(0.5);
    const keyboard = this.input.keyboard!;
    keyboard.once('keydown-ONE', () => {
      this.host.completeObjective('report');
      this.host.finish({ kind: 'completed' });
    });
    keyboard.once('keydown-TWO', () => this.host.finish({ kind: 'dead', cause: 'the red light' }));
    keyboard.once('keydown-THREE', () => this.host.finish({ kind: 'failed', reason: 'the seal was broken' }));
  }
}

export const trainingRoom: MissionModule<Phaser.Game> = {
  definition: m000,
  canLoad: (snapshot) => snapshot.missionVersion === m000.version,
  create(game, _context, host) {
    return {
      start: () => void game.scene.add(KEY, new TrainingRoom(host), true),
      useItem: () => false,
      saveState: () => ({}),
      destroy: () => void game.scene.remove(KEY),
    };
  },
};
