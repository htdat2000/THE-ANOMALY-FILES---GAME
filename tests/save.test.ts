import { describe, expect, it } from 'vitest';
import { m000 } from '../missions/m000/definition';
import type { MissionHost, MissionModule } from '../src/core/mission';
import { checkSuspended, startRun, type Suspended } from '../src/core/run';
import { BACKUP_KEY, SAVE_KEY, loadSave, newSave, parseSave, reconcile, serializeSave, writeSave, type Store } from '../src/core/save';

function memory(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  const store: Store = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
  return { store, map };
}

const suspended: Suspended = { snapshot: { missionVersion: '1', state: { switchOn: true } }, objectiveIds: ['report'], since: 5, inside: true };
const save = { ...newSave('p1'), board: { assignedId: 'm000', completedIds: ['x'], suspended } };

describe('save', () => {
  it('survives a reload and a file round trip', () => {
    const { store } = memory();
    expect(writeSave(store, save)).toBe(true);
    expect(loadSave(store)).toEqual({ data: save, problem: null });
    expect(parseSave(serializeSave(save))).toEqual(save);
  });

  it('rejects files that are not a readable save', () => {
    const bad = [
      'nonsense', 'null', '{}',
      JSON.stringify({ ...save, saveVersion: 2 }),
      JSON.stringify({ ...save, board: { ...save.board, completedIds: [1] } }),
      JSON.stringify({ ...save, board: { ...save.board, assignedId: null } }),
      JSON.stringify({ ...save, board: { ...save.board, suspended: {} } }),
    ];
    for (const text of bad) expect(parseSave(text)).toBeNull();
  });

  it('keeps a copy of an unreadable save', () => {
    const { store, map } = memory({ [SAVE_KEY]: 'broken' });
    expect(loadSave(store).problem).toMatch(/could not be read/);
    expect(map.get(BACKUP_KEY)).toBe('broken');
  });

  it('copes with blocked or full storage', () => {
    expect(loadSave(null).problem).toMatch(/blocking/);
    const full: Store = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
    expect(writeSave(full, save)).toBe(false);
  });

  it('drops a mission that no longer exists', () => {
    expect(reconcile(save.board, ['m001'])).toEqual({ assignedId: null, completedIds: ['x'], suspended: null });
    expect(reconcile(save.board, ['m000'])).toBe(save.board);
  });
});

describe('autosave during a visit', () => {
  it('saves on entry and each change, and stops after the result', () => {
    let host!: MissionHost;
    const state = { n: 0 };
    const mission: MissionModule<null> = {
      definition: m000,
      canLoad: () => true,
      create: (_s, _c, h) => {
        host = h;
        return { start() {}, useItem: () => false, saveState: () => state, destroy() {} };
      },
    };
    const saves: Suspended[] = [];
    startRun(mission, null, null, () => {}, (s) => saves.push(s));
    state.n = 1;
    host.requestAutosave();
    host.completeObjective('report');
    host.finish({ kind: 'dead', cause: 'test' });
    host.requestAutosave();
    expect(saves.map((s) => [s.snapshot.state, s.objectiveIds.length, s.inside])).toEqual([
      [{ n: 0 }, 0, true], [{ n: 1 }, 0, true], [{ n: 1 }, 1, true],
    ]);
  });

  it('does not fail a player who was inside when the tab closed', () => {
    const mission = { definition: m000, canLoad: () => true, create: () => { throw new Error(); }, failureWhileAway: () => 'late' };
    expect(checkSuspended(save.board, mission).notice).toBeNull();
  });
});
