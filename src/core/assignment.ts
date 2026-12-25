/** Mission draw and terminal text. No Phaser imports. */
import { TILE } from './base';
import type { MissionDefinition } from './mission';

export const TERMINAL = { x: 13.5 * TILE, y: 3.5 * TILE };
/** Mission Gate in the Transition Chamber. */
export const GATE = { x: 16 * TILE, y: 15.5 * TILE };
/** Desk in Personal Quarters: manual save, export, import. */
export const DESK = { x: 3 * TILE, y: 14.5 * TILE };
const REACH = 1.5 * TILE;

type Point = { x: number; y: number };
const near = (p: Point, target: Point) => Math.hypot(p.x - target.x, p.y - target.y) <= REACH;
export const nearTerminal = (p: Point) => near(p, TERMINAL);
export const nearGate = (p: Point) => near(p, GATE);
export const nearDesk = (p: Point) => near(p, DESK);

/**
 * Keeps the current assignment; otherwise draws one uncompleted mission with equal chance.
 * `excludeId` is skipped unless it is the only one left. null when every mission is completed.
 */
export function assign(
  pool: readonly MissionDefinition[],
  currentId: string | null,
  completedIds: readonly string[] = [],
  random: () => number = Math.random,
  excludeId: string | null = null,
): MissionDefinition | null {
  const eligible = pool.filter((m) => !completedIds.includes(m.id));
  const current = eligible.find((m) => m.id === currentId);
  if (current) return current;
  const others = eligible.filter((m) => m.id !== excludeId);
  const candidates = others.length ? others : eligible;
  return candidates[Math.floor(random() * candidates.length)] ?? null;
}

export function describeAssignment(m: MissionDefinition | null, suspended = false): string {
  if (!m) return 'All missions completed.';
  return [
    `${m.code}  ${m.name}`,
    ...(suspended ? ['Status: Suspended'] : []),
    `Difficulty: ${m.difficulty}    Type: ${m.type}`,
    '',
    m.description,
    m.briefing,
    '',
    'Anomaly: not revealed',
    `Required equipment: ${m.requiredItemIds.join(', ') || 'none'}`,
    `Can be rejected: ${m.rejectable ? 'yes' : 'no'}`,
    ...(m.exitAllowed ? [] : ['WARNING: no exit once entered.']),
  ].join('\n');
}
