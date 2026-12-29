/** Clue journal and anomaly discovery. No Phaser imports. */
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
