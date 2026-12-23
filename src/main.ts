import * as Phaser from 'phaser';
import { DISPLAY } from './core/display';
import { BaseScene } from './scenes/base-scene';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: DISPLAY.width,
  height: DISPLAY.height,
  backgroundColor: DISPLAY.background,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BaseScene],
});
