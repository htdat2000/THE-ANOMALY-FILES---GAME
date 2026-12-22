import { describe, expect, it } from 'vitest';
import { DISPLAY } from '../src/core/display';

describe('display', () => {
  it('is 16:9', () => {
    expect(DISPLAY.width / DISPLAY.height).toBeCloseTo(16 / 9);
  });
});
