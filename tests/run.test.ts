import { describe, expect, it } from 'vitest';
import { m000 } from '../missions/m000/definition';
import { GATE, assign, nearGate } from '../src/core/assignment';
import { SPAWN, fits } from '../src/core/base';
import type { EnterContext, MissionDefinition, MissionHost, MissionModule, MissionResult } from '../src/core/mission';
import { EMPTY_BOARD, applyResult, checkSuspended, reject, startRun, type Suspended } from '../src/core/run';

function fake(definition: MissionDefinition = m000, extra: Partial<MissionModule<null>> = {}) {
  const seen = { host: null as unknown as MissionHost, context: null as unknown as EnterContext, destroyed: 0 };
  const state = { doors: ['a'] };
  const mission: MissionModule<null> = {
    definition,
    canLoad: (s) => s.missionVersion === definition.version,
    create: (_s, context, host) => {
      Object.assign(seen, { context, host });
      return { start() {}, useItem: () => false, saveState: () => state, destroy: () => void seen.destroyed++ };
    },
    ...extra,
  };
  return { mission, seen, state };
}

function visit(definition = m000, resume: Suspended | null = null) {
  const f = fake(definition);
  const results: MissionResult[] = [];
  let suspended: Suspended | null = null;
  startRun(f.mission, null, resume, (r, s) => {
    results.push(r);
    suspended = s;
  });
  return { ...f, results, suspended: () => suspended as Suspended | null };
}

const exitOnce = () => {
  const v = visit();
  v.seen.host.completeObjective('report');
  v.seen.host.finish({ kind: 'exited' });
  return v;
};

const suspendedBoard = () => ({ ...EMPTY_BOARD, assignedId: 'm000', suspended: exitOnce().suspended() });

describe('mission run', () => {
  it('accepts completed only after required objectives', () => {
    const v = visit();
    v.seen.host.finish({ kind: 'completed' });
    expect(v.results).toEqual([]);
    v.seen.host.completeObjective('report');
    v.seen.host.finish({ kind: 'completed' });
    expect(v.results).toEqual([{ kind: 'completed' }]);
  });

  it('takes only the first result and destroys once', () => {
    const v = visit();
    v.seen.host.finish({ kind: 'dead', cause: 'test' });
    v.seen.host.finish({ kind: 'failed', reason: 'late' });
    expect(v.results).toHaveLength(1);
    expect(v.seen.destroyed).toBe(1);
  });

  it('updates the board for each ending result', () => {
    const board = suspendedBoard();
    const completed = applyResult(board, 'm000', { kind: 'completed' });
    expect(assign([m000], completed.assignedId, completed.completedIds)).toBeNull();
    for (const result of [{ kind: 'dead', cause: '' }, { kind: 'failed', reason: '' }] as const) {
      const after = applyResult(board, 'm000', result);
      expect(after).toEqual(EMPTY_BOARD);
    }
  });

  it('has a reachable gate', () => {
    expect(fits(GATE.x, GATE.y)).toBe(true);
    expect(nearGate(SPAWN)).toBe(false);
  });
});

describe('exit and resume', () => {
  it('keeps a copy of the map and objectives', () => {
    const v = exitOnce();
    v.state.doors.push('b');
    expect(v.suspended()?.snapshot).toEqual({ missionVersion: '1', state: { doors: ['a'] } });

    const back = visit(m000, v.suspended());
    expect(back.seen.context.snapshot).toEqual(v.suspended()?.snapshot);
    back.seen.host.finish({ kind: 'completed' }); // objective from the first visit still counts
    expect(back.results).toEqual([{ kind: 'completed' }]);
  });

  it('ignores an exit from a no-exit mission', () => {
    const v = visit({ ...m000, exitAllowed: false });
    v.seen.host.finish({ kind: 'exited' });
    expect(v.results).toEqual([]);
    v.seen.host.finish({ kind: 'dead', cause: 'test' });
    expect(v.results).toHaveLength(1);
  });

  it('restarts an unloadable map without penalty', () => {
    const { board, notice } = checkSuspended(suspendedBoard(), fake({ ...m000, version: '2' }).mission);
    expect(board).toEqual({ ...EMPTY_BOARD, assignedId: 'm000' });
    expect(notice).toMatch(/starts fresh/);
  });

  it('fails a mission that says so while the player is away', () => {
    const before = suspendedBoard();
    expect(checkSuspended(before, fake().mission)).toEqual({ board: before, notice: null });
    const { mission } = fake(m000, { failureWhileAway: () => 'too late' });
    const { board, notice } = checkSuspended(before, mission);
    expect(board).toEqual(EMPTY_BOARD);
    expect(notice).toMatch(/too late/);
  });
});

describe('reject', () => {
  const other = { ...m000, id: 'x' };

  it('deletes the saved map and draws another mission', () => {
    const board = reject(suspendedBoard(), [m000, other], () => 0);
    expect(board).toEqual({ ...EMPTY_BOARD, assignedId: 'x' });
  });

  it('redraws the only mission', () => {
    expect(reject(suspendedBoard(), [m000])).toEqual({ ...EMPTY_BOARD, assignedId: 'm000' });
  });

  it('refuses a mission that cannot be rejected', () => {
    expect(reject(suspendedBoard(), [{ ...m000, rejectable: false }])).toBeNull();
    expect(reject(EMPTY_BOARD, [m000])).toBeNull();
  });
});
