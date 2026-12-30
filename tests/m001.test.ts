import { describe, expect, it } from 'vitest';
import { TILE } from '../src/core/base';
import * as L from '../missions/m001/logic';

const center = (col: number, row: number) => ({ x: (col + 0.5) * TILE, y: (row + 0.5) * TILE });
const atDoor = (s: L.State, id: string) => {
  const d = L.DOORS[id]!;
  Object.assign(s, center(d.col, d.row < 9 ? 8 : 9));
  return s;
};
const wait = (s: L.State, ms: number) => L.step(s, 0, 0, ms);
const use = (s: L.State, id: L.SpotId) => {
  Object.assign(s, { x: L.SPOTS[id].x, y: L.SPOTS[id].y });
  return L.interact(s);
};

describe('m001 rules', () => {
  it('kills only while the handle moves', () => {
    const s = atDoor(L.newState(), 'r7');
    expect(wait(s, 0)).toEqual(['r7']);
    wait(s, L.HANDLE_FROM);
    expect(L.interact(s)?.dead).toBeDefined();
    wait(s, L.PAUSE_FROM - L.HANDLE_FROM);
    expect(L.handleMoving(s.knocks.r7)).toBe(false);
    expect(L.interact(s)?.dead).toBeDefined(); // the false stop
    wait(s, L.HANDLE_STOPS);
    expect(L.interact(s)?.dead).toBeUndefined();
    expect(s.opened).toEqual(['r7']);
  });

  it('shuts in a player who goes in early', () => {
    const s = atDoor(L.newState(), 'r7');
    wait(s, 0);
    L.interact(s);
    expect(s.opened).toEqual(['r7']);
    for (let i = 0; i < 20; i++) L.step(s, 0, 1, 50);
    expect(s.opened).toEqual([]);
    Object.assign(s, center(16, 11));
    expect(L.interact(s)?.dead).toBeDefined();
    wait(s, L.HANDLE_STOPS);
    expect(L.interact(s)?.dead).toBeUndefined();
    expect(s.opened).toEqual(['r7']);
  });

  it('knocks at room 12 on every approach, and at room 3 only after the registry', () => {
    const s = atDoor(L.newState(), 'r12');
    expect(wait(s, 0)).toEqual(['r12']);
    wait(s, L.HANDLE_STOPS);
    expect(wait(s, 0)).toEqual([]);
    Object.assign(s, center(5, 14));
    wait(s, 0);
    expect(wait(atDoor(s, 'r12'), 0)).toEqual(['r12']);
    expect(wait(atDoor(s, 'r3'), 0)).toEqual([]);
    s.found.push('registry');
    expect(wait(s, 0)).toEqual(['r3']);
  });

  it('can be walked from the car to the reception desk', () => {
    const s = L.newState();
    for (let i = 0; i < 20; i++) L.step(s, 0, -1, 50);
    expect(s.y).toBeLessThan(12 * TILE);
  });

  it('can be passed with everything, or failed', () => {
    const s = L.newState();
    expect(L.ending(s)).toEqual({ completed: false, objectives: [] });
    use(s, 'guestbook');
    use(s, 'complaint');
    expect(use(s, 'clipboard')?.objectives).toEqual(['rule']);
    use(s, 'key');
    atDoor(s, 'office');
    L.interact(s);
    expect(s.opened).toEqual(['office']);
    use(s, 'registry');
    use(s, 'cassette');
    expect(L.ending(s)).toEqual({ completed: true, objectives: ['registry', 'tape'] });
  });

  it('will not complete without the guest book', () => {
    const s = L.newState();
    use(s, 'registry');
    expect(L.ending(s)).toBeNull();
  });
});
