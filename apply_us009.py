"""US-009. Run once from the repo root: python3 apply_us009.py"""
from pathlib import Path

files, new = {}, {}

def sub(path, old, text):
    s = files.get(path) or Path(path).read_text(encoding='utf-8')
    assert s.count(old) == 1, f'{path}: expected one match for {old!r}. Nothing was changed.'
    files[path] = s.replace(old, text)

new['src/core/records.ts'] = r'''/** Clue journal and anomaly discovery. No Phaser imports. */
import { a000 } from '../../missions/m000/anomaly';
import { a001 } from '../../missions/m001/anomaly';

export interface Anomaly {
  id: string;
  designation: string;
  limited: string;
  full: { name: string; classification: string; background: string; rules: string; notes: string[] };
}
export interface Clue { missionId: string; id: string; text: string }
export type Status = 'encountered' | 'recorded';
export interface Records { clues: readonly Clue[]; anomalies: Readonly<Record<string, Status>> }
export const EMPTY_RECORDS: Records = { clues: [], anomalies: {} };
export const ANOMALIES: readonly Anomaly[] = [a000, a001];

export function addClue(r: Records, clue: Clue): Records {
  if (r.clues.some((c) => c.missionId === clue.missionId && c.id === clue.id)) return r;
  return { ...r, clues: [...r.clues, clue] };
}

/** Recorded is never downgraded. */
export function discover(r: Records, id: string, status: Status): Records {
  if (r.anomalies[id] === 'recorded' || r.anomalies[id] === status) return r;
  return { ...r, anomalies: { ...r.anomalies, [id]: status } };
}

export function journalEntries(r: Records, codes: Record<string, string>) {
  return r.clues.map((c, i) => {
    const name = `${codes[c.missionId] ?? c.missionId}  clue ${i + 1}`;
    return { name, note: '', detail: { name, category: 'Clue', description: c.text, heading: '', effect: '', facts: [] as string[] } };
  });
}

/** Unknown anomalies are not listed. */
export function databaseEntries(r: Records) {
  return ANOMALIES.filter((a) => r.anomalies[a.id]).map((a) => {
    const full = r.anomalies[a.id] === 'recorded' ? a.full : null;
    return {
      name: `${a.designation}  ${full?.name ?? '???'}`,
      note: full ? 'Recorded' : 'Encountered',
      detail: {
        name: full?.name ?? 'Identity unconfirmed',
        category: full?.classification ?? 'Classification pending',
        description: full?.background ?? a.limited,
        heading: full ? 'Rules' : '',
        effect: full?.rules ?? '',
        facts: full?.notes ?? [],
      },
    };
  });
}
'''

new['missions/m000/anomaly.ts'] = r'''import type { Anomaly } from '../../src/core/records';

export const a000: Anomaly = {
  id: 'a000', designation: 'ARC-000',
  limited: 'A training exercise is in progress.',
  full: {
    name: 'Training Target', classification: 'Simulation / None',
    background: 'A drill used by A.R.C. to check new field staff.',
    rules: 'Do not touch the red light.', notes: [],
  },
};
'''

new['missions/m001/anomaly.ts'] = r'''import type { Anomaly } from '../../src/core/records';

export const a001: Anomaly = {
  id: 'a001', designation: 'ARC-001',
  limited: 'Something is present in a closed roadside motel.',
  full: {
    name: 'The Night Clerk', classification: 'Intelligent Presence / Threat Low',
    background: 'An unidentified presence in an abandoned motel. Its origin and link to the missing guests are unknown.',
    rules: 'It knocks three times from inside a guest room, then tries the handle. A door must stay shut until the handle is still.',
    notes: [
      'Seen only as a silhouette, never confirmed.',
      'The registry has entries dated after closure. One names an unidentified person.',
    ],
  },
};
'''

new['tests/records.test.ts'] = r'''import { describe, expect, it } from 'vitest';
import { EMPTY_RECORDS, addClue, databaseEntries, discover } from '../src/core/records';
import { newSave, parseSave } from '../src/core/save';

describe('records', () => {
  it('keeps one copy of a clue', () => {
    const clue = { missionId: 'm001', id: 'C1', text: 't' };
    expect(addClue(addClue(EMPTY_RECORDS, clue), clue).clues).toEqual([clue]);
  });

  it('unlocks the full record and never downgrades', () => {
    const met = discover(EMPTY_RECORDS, 'a001', 'encountered');
    expect(databaseEntries(met)[0]?.detail.effect).toBe('');
    const done = discover(discover(met, 'a001', 'recorded'), 'a001', 'encountered');
    expect(databaseEntries(done)[0]?.note).toBe('Recorded');
  });

  it('loads a version 2 save', () => {
    const { records: _, ...old } = newSave('p');
    expect(parseSave(JSON.stringify({ ...old, saveVersion: 2 }))?.records).toEqual(EMPTY_RECORDS);
  });
});
'''

p = 'src/core/save.ts'
sub(p, "import { EMPTY_BOARD,", "import { EMPTY_RECORDS, type Records } from './records';\nimport { EMPTY_BOARD,")
sub(p, "SAVE_VERSION = 2;", "SAVE_VERSION = 3;")
sub(p, "  player: Player;\n}", "  player: Player;\n  records: Records;\n}")
sub(p, "player: newPlayer() };\n}", "player: newPlayer(), records: EMPTY_RECORDS };\n}")
sub(p, "saveVersion: SAVE_VERSION, player: newPlayer() };",
    "saveVersion: 2, player: newPlayer() };\n    // Version 2 had no journal or database.\n    if (isObject(d) && d.saveVersion === 2) d = { ...d, saveVersion: SAVE_VERSION, records: EMPTY_RECORDS };")
sub(p, "!isPlayer(d.player)) return null;",
    "!isPlayer(d.player)) return null;\n    const r = d.records;\n    if (!isObject(r) || !Array.isArray(r.clues) || !isObject(r.anomalies)) return null;\n    if (!r.clues.every((c) => isObject(c) && isStrings([c.missionId, c.id, c.text]))) return null;")
sub('tests/save.test.ts', "saveVersion: 2 }),", "saveVersion: 9 }),")

p = 'src/core/run.ts'
sub(p, " Clues arrive in US-009.", "")
sub(p, "  initial: Player = newPlayer(),\n", "  initial: Player = newPlayer(),\n  onClue: (clue: { id: string; text: string }) => void = () => {},\n")
sub(p, "      addClue() {},", "      addClue: (clue) => {\n        if (ended) return;\n        onClue(clue);\n        autosave();\n      },")

sub('src/core/supply.ts', "export const SHOP",
    "export const JOURNAL = { x: 3 * TILE, y: 3.5 * TILE };\nexport const DATABASE = { x: 7.5 * TILE, y: 3.5 * TILE };\nexport const SHOP")
sub('src/core/supply.ts', "export const nearShop",
    "export const nearJournal = (p: { x: number; y: number }) => near(p, JOURNAL);\nexport const nearDatabase = (p: { x: number; y: number }) => near(p, DATABASE);\nexport const nearShop")

p = 'src/scenes/item-panel.ts'
sub(p, "description: string; effect: string;", "description: string; heading?: string; effect: string;")
sub(p, "line('Use', 13, '#d9a441');", "line(d.heading ?? 'Use', 13, '#d9a441');")

p = 'src/scenes/base-scene.ts'
sub(p, "import { SHOP, STORAGE, nearShop, nearStorage }",
    "import { addClue, databaseEntries, discover, journalEntries, type Records } from '../core/records';\nimport { DATABASE, JOURNAL, SHOP, STORAGE, nearDatabase, nearJournal, nearShop, nearStorage }")
sub(p, "station: 'shop' | 'storage' = 'shop';", "station: 'shop' | 'storage' | 'journal' | 'database' = 'shop';")
sub(p, "    this.player = this.add.rectangle(",
    "    this.add.rectangle(JOURNAL.x, JOURNAL.y, TILE * 1.4, TILE * 0.7, 0x7a6f4a);\n    this.add.rectangle(DATABASE.x, DATABASE.y, TILE * 1.4, TILE * 0.7, 0x4a6f7a);\n    this.player = this.add.rectangle(")
sub(p, "    } else if (nearShop(this.player)) {",
    "    } else if (nearJournal(this.player)) {\n      this.showPrompt('E: Personal Journal', JOURNAL.x + TILE, JOURNAL.y + TILE * 1.3);\n      if (use) this.openItems('journal');\n    } else if (nearDatabase(this.player)) {\n      this.showPrompt('E: Anomaly Database', DATABASE.x, DATABASE.y + TILE * 1.3);\n      if (use) this.openItems('database');\n    } else if (nearShop(this.player)) {")
sub(p, "  private commit(board: Board, player: Player = this.data_.player) {",
    "  private commit(board: Board, player: Player = this.data_.player, records: Records = this.data_.records) {")
sub(p, "board, player, savedAt", "board, player, records, savedAt")
# Old saves: rebuild database status from the board.
sub(p, "    this.resumePending = this.board.suspended?.inside === true;",
    "    let { records } = this.data_;\n    for (const { definition: d } of MISSIONS) {\n      if (this.board.completedIds.includes(d.id)) records = discover(records, d.anomalyId, 'recorded');\n      else if (this.board.suspended && this.board.assignedId === d.id) records = discover(records, d.anomalyId, 'encountered');\n    }\n    this.commit(this.board, this.data_.player, records);\n    this.resumePending = this.board.suspended?.inside === true;")
sub(p, "  private openItems(station: 'shop' | 'storage') {", "  private openItems(station: BaseScene['station']) {")
sub(p, "  private listed(): Item[] {\n",
    "  private entries() {\n    if (this.station === 'journal') {\n      const codes = Object.fromEntries(MISSIONS.map((m) => [m.definition.id, m.definition.code]));\n      return journalEntries(this.data_.records, codes);\n    }\n    return this.station === 'database' ? databaseEntries(this.data_.records) : null;\n  }\n\n  private listed(): Item[] {\n    if (this.entries()) return [];\n")
sub(p, "const length = this.listed().length;", "const length = (this.entries() ?? this.listed()).length;")
sub(p, "  private showItems(message = '') {\n",
    "  private showItems(message = '') {\n    const entries = this.entries();\n    if (entries) {\n      const journal = this.station === 'journal';\n      this.items.show({\n        title: journal ? 'Personal Journal' : 'Anomaly Database',\n        status: `${entries.length} entries`,\n        rows: entries,\n        selected: this.selected,\n        empty: journal ? 'No clues recorded yet.' : 'No anomalies encountered yet.',\n        detail: entries[this.selected]?.detail,\n        actions: [],\n        message: '',\n        select: (i) => this.select(i),\n        close: () => this.items.close(),\n      });\n      return;\n    }\n")
sub(p, "    this.scene.sleep();\n",
    "    this.scene.sleep();\n    const { id, anomalyId } = mission.definition;\n    this.commit(this.board, this.data_.player, discover(this.data_.records, anomalyId, 'encountered'));\n")
sub(p, "        this.commit(applyResult(this.board, mission.definition.id, result, suspended), player);",
    "        const records = result.kind === 'completed' ? discover(this.data_.records, anomalyId, 'recorded') : this.data_.records;\n        this.commit(applyResult(this.board, id, result, suspended), player, records);")
sub(p, "      this.data_.player,\n    );",
    "      this.data_.player,\n      (clue) => this.commit(this.board, this.data_.player, addClue(this.data_.records, { ...clue, missionId: id })),\n    );")

# A clue in the Training Room, so the journal can be tried now.
p = 'missions/m000/index.ts'
sub(p, "      '6  Mark the wall (uses 1 chalk)',", "      '6  Mark the wall (uses 1 chalk)',\n      '7  Read the posted note',")
sub(p, "    keyboard.once('keydown-FIVE'",
    "    keyboard.on('keydown-SEVEN', () => this.host.addClue({ id: 'note', text: 'The red one is not a button.' }));\n    keyboard.once('keydown-FIVE'")

sub('CHANGELOG.md', "- US-010: Mission 001 design", "- US-009: Personal Journal and Anomaly Database in the Research Room; save version 3.\n- US-010: Mission 001 design")
p = 'docs/00-project-state.md'
sub(p, "**Revision:** 20 | **Updated:** 2026-12-28 | **By chat:** SPR-01 approval", "**Revision:** 21 | **Updated:** 2026-12-29 | **By chat:** US-009 build")
sub(p, "| In Sprint | 3 | next |", "| In Review | 3 | not run yet |")
sub(p, "save version 2, reads and migrates 1", "save version 3, reads and migrates 1 and 2")
sub(p, "Nothing pending.", "US-009: typecheck, tests, build, browser play.")
sub(p, "- 2026-12-28 | SPR-01 approval", "- 2026-12-29 | US-009 build | Journal, database, save v3; not run; In Review\n- 2026-12-28 | SPR-01 approval")
sub('docs/sprints/sprint-01.md', "| 3 | In Sprint | No | US-008 |", "| 3 | In Review | No | US-008 |")

# Write only after every match succeeded.
for path, text in {**files, **new}.items():
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(text, encoding='utf-8', newline='\n')
print('US-009 applied. Now run: npm run typecheck && npm test && npm run build')
