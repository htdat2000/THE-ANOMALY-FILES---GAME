/** Supply Room spots. */
import { TILE } from './base';

export const JOURNAL = { x: 3 * TILE, y: 3.5 * TILE };
export const DATABASE = { x: 7.5 * TILE, y: 3.5 * TILE };
export const SHOP = { x: 24.5 * TILE, y: 3.5 * TILE };
export const STORAGE = { x: 28.5 * TILE, y: 3.5 * TILE };
const near = (p: { x: number; y: number }, t: { x: number; y: number }) => Math.hypot(p.x - t.x, p.y - t.y) <= 1.5 * TILE;
export const nearJournal = (p: { x: number; y: number }) => near(p, JOURNAL);
export const nearDatabase = (p: { x: number; y: number }) => near(p, DATABASE);
export const nearShop = (p: { x: number; y: number }) => near(p, SHOP);
export const nearStorage = (p: { x: number; y: number }) => near(p, STORAGE);
