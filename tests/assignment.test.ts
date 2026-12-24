import { describe, expect, it } from 'vitest';
import { m000 } from '../missions/m000/definition';
import { TERMINAL, assign, describeAssignment, nearTerminal } from '../src/core/assignment';
import { SPAWN } from '../src/core/base';

const other = { ...m000, id: 'x', exitAllowed: false };

describe('assignment', () => {
  it('draws, then keeps the same mission', () => {
    expect(assign([m000, other], null, [], () => 0.9)).toBe(other);
    expect(assign([m000, other], 'x', [], () => 0)).toBe(other);
  });
  it('skips completed missions and reports an empty pool', () => {
    expect(assign([m000, other], null, ['m000'], () => 0)).toBe(other);
    expect(assign([m000], 'm000', ['m000'])).toBeNull();
    expect(describeAssignment(null)).toMatch(/completed/);
  });
  it('warns only for no-exit missions', () => {
    expect(describeAssignment(other)).toMatch(/no exit/);
    expect(describeAssignment(m000)).not.toMatch(/no exit/);
  });
  it('shows the suspended status', () => {
    expect(describeAssignment(m000, true)).toMatch(/Suspended/);
    expect(describeAssignment(m000)).not.toMatch(/Suspended/);
  });
  it('is only usable up close', () => {
    expect(nearTerminal(TERMINAL)).toBe(true);
    expect(nearTerminal(SPAWN)).toBe(false);
  });
});
