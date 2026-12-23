import { describe, expect, it } from 'vitest';
import { m000 } from '../missions/m000/definition';
import { GATE, assign, nearGate } from '../src/core/assignment';
import { SPAWN, fits } from '../src/core/base';
import type { MissionHost, MissionModule, MissionResult } from '../src/core/mission';
import { EMPTY_BOARD, applyResult, startRun } from '../src/core/run';

function visit() {
  let host!: MissionHost;
  const results: MissionResult[] = [];
  let destroyed = 0;
  const mission: MissionModule<null> = {
    definition: m000,
    canLoad: () => true,
    create: (_s, _c, h) => {
      host = h;
      return { start() {}, useItem: () => false, saveState: () => ({}), destroy: () => void destroyed++ };
    },
  };
  startRun(mission, null, (r) => results.push(r));
  return { host, results, destroyed: () => destroyed };
}

describe('mission run', () => {
  it('accepts completed only after required objectives', () => {
    const v = visit();
    v.host.finish({ kind: 'completed' });
    expect(v.results).toEqual([]);
    v.host.completeObjective('report');
    v.host.finish({ kind: 'completed' });
    expect(v.results).toEqual([{ kind: 'completed' }]);
  });

  it('takes only the first result and destroys once', () => {
    const v = visit();
    v.host.finish({ kind: 'dead', cause: 'test' });
    v.host.finish({ kind: 'failed', reason: 'late' });
    expect(v.results).toHaveLength(1);
    expect(v.destroyed()).toBe(1);
  });

  it('updates the board for each result', () => {
    const board = { ...EMPTY_BOARD, assignedId: 'm000' };
    const completed = applyResult(board, 'm000', { kind: 'completed' });
    expect(assign([m000], completed.assignedId, completed.completedIds)).toBeNull();
    for (const result of [{ kind: 'dead', cause: '' }, { kind: 'failed', reason: '' }] as const) {
      const after = applyResult(board, 'm000', result);
      expect(after.assignedId).toBeNull();
      expect(assign([m000], after.assignedId, after.completedIds)).toBe(m000);
    }
  });

  it('has a reachable gate', () => {
    expect(fits(GATE.x, GATE.y)).toBe(true);
    expect(nearGate(SPAWN)).toBe(false);
  });
});
