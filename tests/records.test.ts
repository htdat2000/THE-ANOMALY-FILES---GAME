import { describe, expect, it } from 'vitest';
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
