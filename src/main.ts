import * as Phaser from 'phaser';
import { DISPLAY } from './core/display';

class BlankScene extends Phaser.Scene {
  constructor() {
    super('blank');
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: DISPLAY.width,
  height: DISPLAY.height,
  backgroundColor: DISPLAY.background,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BlankScene],
});
