/** Base map and movement. No Phaser imports, so it is testable in Node. */
export const TILE = 30;
export const COLS = 32;
export const ROWS = 18;
export const PLAYER_HALF = 10;
export const PLAYER_SPEED = 150; // px per second

/** Rectangle in tiles. */
export interface Area { x: number; y: number; w: number; h: number }

export const ROOMS: readonly (Area & { name: string })[] = [
  { name: 'Research Room', x: 1, y: 1, w: 9, h: 6 },
  { name: 'Operations Center', x: 11, y: 1, w: 10, h: 6 },
  { name: 'Supply Room', x: 22, y: 1, w: 9, h: 6 },
  { name: 'Personal Quarters', x: 1, y: 11, w: 9, h: 6 },
  { name: 'Transition Chamber', x: 11, y: 11, w: 10, h: 6 },
  { name: 'Restricted Sector', x: 22, y: 11, w: 9, h: 6 }, // sealed: no door
];
const CORRIDOR: Area = { x: 1, y: 8, w: 30, h: 2 };
const DOORS: readonly Area[] = [
  { x: 5, y: 7, w: 2, h: 1 }, { x: 15, y: 7, w: 2, h: 1 }, { x: 26, y: 7, w: 2, h: 1 },
  { x: 5, y: 10, w: 2, h: 1 }, { x: 15, y: 10, w: 2, h: 1 },
];
const FLOOR: readonly Area[] = [...ROOMS, CORRIDOR, ...DOORS];

export const SPAWN = { x: 16 * TILE, y: 9 * TILE };

export function isWall(col: number, row: number): boolean {
  return !FLOOR.some((a) => col >= a.x && col < a.x + a.w && row >= a.y && row < a.y + a.h);
}

/** Whether the player's box centred at (x, y) overlaps no wall. */
export function fits(x: number, y: number): boolean {
  const edge = PLAYER_HALF - 0.001;
  return [-edge, edge].every((ox) =>
    [-edge, edge].every((oy) => !isWall(Math.floor((x + ox) / TILE), Math.floor((y + oy) / TILE))),
  );
}

/**
 * Moves in the direction (dirX, dirY) for `seconds`. Steps of at most 1 px prevent
 * passing through walls; each axis is tried separately so the player slides along them.
 */
export function move(pos: { x: number; y: number }, dirX: number, dirY: number, seconds: number) {
  let { x, y } = pos;
  const length = Math.hypot(dirX, dirY);
  if (length === 0) return { x, y };
  const distance = PLAYER_SPEED * seconds;
  const steps = Math.ceil(distance);
  const sx = ((dirX / length) * distance) / steps;
  const sy = ((dirY / length) * distance) / steps;
  for (let i = 0; i < steps; i++) {
    if (fits(x + sx, y)) x += sx;
    if (fits(x, y + sy)) y += sy;
  }
  return { x, y };
}
