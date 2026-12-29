// US-013. Run once from the repo root: node apply_us013.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const files = new Map();
function sub(path, old, text) {
  const s = files.get(path) ?? readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  if (s.split(old).length !== 2) throw new Error(`${path}: expected one match for "${old}". Nothing was changed.`);
  files.set(path, s.replace(old, () => text));
}

const p = 'src/scenes/base-scene.ts';
sub(p, "| 'ENTER' | 'SPACE' | 'Q';", "| 'ENTER' | 'SPACE' | 'Q' | 'N';");
sub(p, "| 'desk' | 'import';", "| 'desk' | 'import' | 'reset';");
sub(p, "I: import    E / Esc: close',", "I: import    N: new game    E / Esc: close',");
sub(p, "  import: 'I: replace my progress    E / Esc: cancel',",
  "  import: 'I: replace my progress    E / Esc: cancel',\n  reset: 'N: erase and start over    E / Esc: cancel',");
sub(p, "ENTER,SPACE,Q'", "ENTER,SPACE,Q,N'");
sub(p, "    const importKey = JustDown(k.I);", "    const importKey = JustDown(k.I);\n    const newKey = JustDown(k.N);");
sub(p, "      else if (this.mode === 'import' && importKey) this.applyImport();",
  "      else if (this.mode === 'import' && importKey) this.applyImport();\n      else if (this.mode === 'desk' && newKey) this.showPanel('Start a new game?\\nAll progress will be erased. Export first to keep a copy.', 'reset');\n      else if (this.mode === 'reset' && newKey) this.newGame();");
sub(p, "  private manualSave() {",
  "  private newGame() {\n    this.adopt(newSave(this.data_.playerId));\n    this.player.setPosition(SPAWN.x, SPAWN.y);\n    this.showPanel('New game started.');\n  }\n\n  private manualSave() {");
sub(p, "loadSave, parseSave,", "loadSave, newSave, parseSave,");

sub('CHANGELOG.md', '- US-009: Personal Journal', '- US-013: New game at the desk, with a confirm step.\n- US-009: Personal Journal');
sub('docs/04-backlog.md', '## Ideas (unsorted)',
  '### US-013 (EP-03) New game\n**Priority:** Should | **Points:** 1 | **Status:** In Review | **Sprint:** SPR-01 | **Depends on:** US-007\n**Acceptance criteria**\n- Given any progress, when the player confirms New game at the desk, then SP, items, board, journal and database start over. Cancel changes nothing.\n\n## Ideas (unsorted)');
sub('docs/sprints/sprint-01.md', '## Acceptance criteria', '| US-013 | New game (added 2026-12-29, PO request) | 1 | In Review | No | US-007 |\n\n## Acceptance criteria');
sub('docs/00-project-state.md', '| US-010 |', '| US-013 | New game | In Review | 1 | added by PO |\n| US-010 |');

for (const [path, text] of files) writeFileSync(path, text);
console.log('US-013 applied. Now run: npm run typecheck && npm test && npm run build');
