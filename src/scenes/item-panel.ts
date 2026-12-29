/** Item list with a detail pane, for the shop and storage. Drawing and clicks only. */
import * as Phaser from 'phaser';

export interface ItemView {
  title: string;
  status: string;
  rows: { name: string; note: string }[];
  selected: number;
  empty: string;
  detail?: { name: string; category: string; description: string; heading?: string; effect: string; facts: string[] };
  actions: { label: string; enabled: boolean; run: () => void }[];
  message: string;
  select: (index: number) => void;
  close: () => void;
}

const PAGE = 8;

export class ItemPanel {
  private readonly root: Phaser.GameObjects.Container;

  constructor(private readonly scene: Phaser.Scene) {
    this.root = scene.add.container(0, 0).setDepth(2).setVisible(false);
  }

  get visible() {
    return this.root.visible;
  }

  close() {
    this.root.removeAll(true).setVisible(false);
  }

  show(view: ItemView) {
    this.root.removeAll(true).setVisible(true);
    this.box(80, 50, 800, 440, 0x101418).setStrokeStyle(2, 0x2f6f62);
    this.text(104, 68, view.title, 20);
    this.text(720, 70, view.status, 16, '#d9a441').setOrigin(1, 0);
    this.button(780, 64, 'Close (E)', true, view.close);

    // The list scrolls so that the selection stays visible.
    const last = Math.max(0, view.rows.length - PAGE);
    const first = Phaser.Math.Clamp(view.selected - Math.floor(PAGE / 2), 0, last);
    view.rows.slice(first, first + PAGE).forEach((row, n) => {
      const index = first + n;
      const y = 108 + n * 40;
      this.box(104, y, 340, 36, index === view.selected ? 0x2f6f62 : 0x1b242b)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => view.select(index));
      this.text(114, y + 10, row.name, 15);
      this.text(434, y + 11, row.note, 12, '#9fb8b0').setOrigin(1, 0);
    });
    if (first > 0) this.text(274, 93, '▲ more', 12).setOrigin(0.5, 0);
    if (first < last) this.text(274, 430, '▼ more', 12).setOrigin(0.5, 0);

    const d = view.detail;
    if (!d) this.text(104, 120, view.empty, 16);
    else {
      let y = 108;
      const line = (value: string, size: number, color?: string) => {
        y += this.text(470, y, value, size, color).setWordWrapWidth(386).height + 10;
      };
      line(d.name, 20);
      line(d.category, 13, '#d9a441');
      line(d.description, 15);
      line(d.heading ?? 'Use', 13, '#d9a441');
      line(d.effect, 15);
      line(d.facts.join('\n'), 14, '#9fb8b0');
    }
    let x = 470;
    for (const action of view.actions) x += this.button(x, 408, action.label, action.enabled, action.run) + 12;
    this.text(470, 444, view.message, 14, '#d9a441').setWordWrapWidth(386);
    this.text(104, 462, 'W/S or ↑/↓: choose    Click an item to see it', 12, '#9fb8b0');
  }

  private box(x: number, y: number, w: number, h: number, color: number) {
    const box = this.scene.add.rectangle(x, y, w, h, color).setOrigin(0);
    this.root.add(box);
    return box;
  }

  private text(x: number, y: number, value: string, size: number, color = '#d7f5e8') {
    const text = this.scene.add.text(x, y, value, { fontFamily: 'monospace', fontSize: `${size}px`, color });
    this.root.add(text);
    return text;
  }

  /** Returns its width. */
  private button(x: number, y: number, label: string, enabled: boolean, run: () => void) {
    const text = this.text(x, y, label, 14, enabled ? '#d7f5e8' : '#5f6f6a')
      .setPadding(8, 6)
      .setBackgroundColor(enabled ? '#2f6f62' : '#1b242b');
    if (enabled) text.setInteractive({ useHandCursor: true }).on('pointerdown', run);
    return text.width;
  }
}
