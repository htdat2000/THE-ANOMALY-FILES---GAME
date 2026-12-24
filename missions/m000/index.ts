import * as Phaser from 'phaser';
import type { MissionHost, MissionModule } from '../../src/core/mission';
import { m000 } from './definition';

const KEY = 'm000';

interface State { switchOn: boolean }

/** Test room: keys 1-3 end the visit with a result, 4 changes the room, 5 exits. */
class TrainingRoom extends Phaser.Scene {
  constructor(private readonly host: MissionHost, private readonly state: State) {
    super(KEY);
  }

  create() {
    this.cameras.main.setBackgroundColor('#1b2420');
    const lines = () => [
      'AF-000  Training Room',
      '',
      `Wall switch: ${this.state.switchOn ? 'ON' : 'OFF'}`,
      '',
      '1  File the report (complete)',
      '2  Touch the red light (die)',
      '3  Break the seal (fail)',
      '4  Flip the switch',
      '5  Leave through the exit',
    ].join('\n');
    const text = this.add
      .text(480, 270, lines(), { fontFamily: 'monospace', fontSize: '20px', color: '#d7f5e8' })
      .setOrigin(0.5);
    const keyboard = this.input.keyboard!;
    keyboard.once('keydown-ONE', () => {
      this.host.completeObjective('report');
      this.host.finish({ kind: 'completed' });
    });
    keyboard.once('keydown-TWO', () => this.host.finish({ kind: 'dead', cause: 'the red light' }));
    keyboard.once('keydown-THREE', () => this.host.finish({ kind: 'failed', reason: 'the seal was broken' }));
    keyboard.on('keydown-FOUR', (event: KeyboardEvent) => {
      if (event.repeat) return;
      this.state.switchOn = !this.state.switchOn;
      text.setText(lines());
      this.host.requestAutosave();
    });
    keyboard.once('keydown-FIVE', () => this.host.finish({ kind: 'exited' }));
  }
}

export const trainingRoom: MissionModule<Phaser.Game> = {
  definition: m000,
  canLoad: (snapshot) => snapshot.missionVersion === m000.version,
  create(game, context, host) {
    const saved = context.snapshot?.state as Partial<State> | undefined;
    const state: State = { switchOn: saved?.switchOn ?? false };
    return {
      start: () => void game.scene.add(KEY, new TrainingRoom(host, state), true),
      useItem: () => false,
      saveState: () => ({ ...state }),
      destroy: () => void game.scene.remove(KEY),
    };
  },
};
