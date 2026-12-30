/** Journal over a running mission. The mission keeps running but gets no input while it is open. */
import * as Phaser from 'phaser';
import { ItemPanel, type ItemView } from './item-panel';

export const JOURNAL_OVERLAY = 'journal-overlay';

export class JournalOverlay extends Phaser.Scene {
  private panel!: ItemPanel;
  private selected = 0;
  private muted: Phaser.Scene[] = [];

  constructor(private readonly entries: () => (ItemView['rows'][number] & { detail: ItemView['detail'] })[]) {
    super(JOURNAL_OVERLAY);
  }

  create() {
    this.panel = new ItemPanel(this);
    const keyboard = this.input.keyboard!;
    keyboard.on('keydown-J', (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (this.panel.visible) this.close();
      else this.open();
    });
    keyboard.on('keydown-ESC', () => this.close());
    keyboard.on('keydown-E', () => this.close());
    for (const key of ['W', 'UP']) keyboard.on('keydown-' + key, () => this.move(-1));
    for (const key of ['S', 'DOWN']) keyboard.on('keydown-' + key, () => this.move(1));
  }

  private open() {
    this.muted = this.game.scene.getScenes(true).filter((s) => s !== this);
    for (const scene of this.muted) {
      scene.input.enabled = false;
      scene.input.keyboard!.resetKeys();
      scene.input.keyboard!.enabled = false;
    }
    this.scene.bringToTop();
    // Start on the newest clue.
    this.selected = Math.max(0, this.entries().length - 1);
    this.draw();
  }

  private close() {
    if (!this.panel.visible) return;
    this.panel.close();
    const muted = this.muted;
    // Next tick, so the closing key press does not reach the mission.
    this.time.delayedCall(0, () => {
      for (const scene of muted) {
        if (!scene.input) continue;
        scene.input.enabled = true;
        scene.input.keyboard!.enabled = true;
      }
    });
  }

  private move(by: number) {
    const { length } = this.entries();
    if (!this.panel.visible || !length) return;
    this.selected = (this.selected + by + length) % length;
    this.draw();
  }

  private draw() {
    const entries = this.entries();
    this.panel.show({
      title: 'Personal Journal',
      status: 'J: close',
      rows: entries,
      selected: this.selected,
      empty: 'No clues recorded yet.',
      detail: entries[this.selected]?.detail,
      actions: [],
      message: '',
      select: (i) => {
        this.selected = i;
        this.draw();
      },
      close: () => this.close(),
    });
  }
}
