import { describe, expect, it } from 'vitest';
import { PLAYER_HALF, ROOMS, SPAWN, TILE, fits, isWall, move } from '../src/core/base';

describe('base movement', () => {
  it('spawns on floor and moves', () => {
    expect(fits(SPAWN.x, SPAWN.y)).toBe(true);
    expect(move(SPAWN, 1, 0, 0.1).x).toBeCloseTo(SPAWN.x + 15);
  });

  it('stops at a wall, even with a huge step', () => {
    const end = move(SPAWN, 0, 1, 0.1 * 100); // down through the chamber door to the far wall
    expect(end.y).toBeCloseTo(17 * TILE - PLAYER_HALF, 0);
    expect(fits(end.x, end.y)).toBe(true);
  });

  it('slides along a wall', () => {
    const start = { x: 3 * TILE, y: 8 * TILE + PLAYER_HALF };
    const end = move(start, 1, -1, 0.2);
    expect(end.y).toBe(start.y);
    expect(end.x).toBeGreaterThan(start.x);
  });

  it('can reach every room except the Restricted Sector', () => {
    const seen = new Set<string>();
    const queue = [[Math.floor(SPAWN.x / TILE), Math.floor(SPAWN.y / TILE)]];
    while (queue.length) {
      const [c, r] = queue.pop()!;
      if (isWall(c, r) || seen.has(`${c},${r}`)) continue;
      seen.add(`${c},${r}`);
      queue.push([c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]);
    }
    const reachable = ROOMS.filter((a) => seen.has(`${a.x},${a.y}`)).map((a) => a.name);
    expect(reachable).toEqual(ROOMS.slice(0, 5).map((a) => a.name));
  });
});
