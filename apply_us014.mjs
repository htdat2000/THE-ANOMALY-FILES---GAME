// US-014. Run once from the repo root: node apply_us014.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const files = new Map();
function sub(path, old, text) {
  const s = files.get(path) ?? readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  if (s.split(old).length !== 2) throw new Error(`${path}: expected one match for "${old}". Nothing was changed.`);
  files.set(path, s.replace(old, () => text));
}

const overlay = `/** Journal over a running mission. The mission keeps running but gets no input while it is open. */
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
`;

const p = 'src/scenes/base-scene.ts';
sub(p, "import { ItemPanel, type ItemView } from './item-panel';",
  "import { ItemPanel, type ItemView } from './item-panel';\nimport { JOURNAL_OVERLAY, JournalOverlay } from './journal-overlay';");
sub(p, "  private entries() {\n    if (this.station === 'journal') {\n      const codes = Object.fromEntries(MISSIONS.map((m) => [m.definition.id, m.definition.code]));\n      return journalEntries(this.data_.records, codes);\n    }\n",
  "  private journal() {\n    const codes = Object.fromEntries(MISSIONS.map((m) => [m.definition.id, m.definition.code]));\n    return journalEntries(this.data_.records, codes);\n  }\n\n  private entries() {\n    if (this.station === 'journal') return this.journal();\n");
sub(p, "    startRun(\n      mission,\n",
  "    this.game.scene.add(JOURNAL_OVERLAY, new JournalOverlay(() => this.journal()), true);\n    startRun(\n      mission,\n");
sub(p, "        this.scene.wake();\n",
  "        this.game.scene.remove(JOURNAL_OVERLAY);\n        this.scene.wake();\n");

sub('missions/m000/index.ts', "      '7  Read the posted note',", "      '7  Read the posted note',\n      'J  Open the journal',");
sub('CHANGELOG.md', '- US-009: Personal Journal', '- US-014: J opens the journal during a mission.\n- US-009: Personal Journal');
sub('docs/04-backlog.md', '## Ideas (unsorted)',
  '### US-014 (EP-03) Journal during a mission\n**Priority:** Must | **Points:** 1 | **Status:** In Review | **Sprint:** SPR-01 | **Depends on:** US-009\n**Acceptance criteria**\n- Given a mission is running, when J is pressed, then the journal opens with the newest clue selected; the mission keeps running but takes no input until it is closed.\n\n## Ideas (unsorted)');
sub('docs/sprints/sprint-01.md', '## Acceptance criteria', '| US-014 | Journal during a mission (added 2026-12-29, PO approved) | 1 | In Review | No | US-009 |\n\n## Acceptance criteria');
sub('docs/00-project-state.md', '| US-010 |', '| US-014 | Journal during a mission | In Review | 1 | added by PO |\n| US-010 |');

writeFileSync('src/scenes/journal-overlay.ts', overlay);
for (const [path, text] of files) writeFileSync(path, text);
console.log('US-014 applied. Now run: npm run typecheck && npm test && npm run build');
