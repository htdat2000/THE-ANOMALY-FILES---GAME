/** Mission draw and terminal text. No Phaser imports. */
import { TILE } from './base';
import type { MissionDefinition } from './mission';

export const TERMINAL = { x: 13.5 * TILE, y: 3.5 * TILE };
const REACH = 1.5 * TILE;

export const nearTerminal = (p: { x: number; y: number }) =>
  Math.hypot(p.x - TERMINAL.x, p.y - TERMINAL.y) <= REACH;

/**
 * Keeps the current assignment; otherwise draws one uncompleted mission with equal chance.
 * null when every mission is completed.
 */
export function assign(
  pool: readonly MissionDefinition[],
  currentId: string | null,
  completedIds: readonly string[] = [],
  random: () => number = Math.random,
): MissionDefinition | null {
  const eligible = pool.filter((m) => !completedIds.includes(m.id));
  return eligible.find((m) => m.id === currentId) ?? eligible[Math.floor(random() * eligible.length)] ?? null;
}

export function describeAssignment(m: MissionDefinition | null): string {
  if (!m) return 'All missions completed.';
  return [
    `${m.code}  ${m.name}`,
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
