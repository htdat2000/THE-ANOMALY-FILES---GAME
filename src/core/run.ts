/** Runs one mission visit and applies its result to the board. No Phaser imports. */
import { assign } from './assignment';
import type { MissionDefinition, MissionInstance, MissionModule, MissionResult, Snapshot } from './mission';

/** What core keeps for an exited mission. Not saved to the browser until US-007. */
export interface Suspended {
  snapshot: Snapshot;
  objectiveIds: readonly string[];
  /** Time of the exit, ms. */
  since: number;
}

export interface Board {
  assignedId: string | null;
  completedIds: readonly string[];
  /** Belongs to the assigned mission. */
  suspended: Suspended | null;
}

export const EMPTY_BOARD: Board = { assignedId: null, completedIds: [], suspended: null };

/** Exited stays on the board. Every other result deletes the saved map and makes the next draw due. */
export function applyResult(
  board: Board,
  missionId: string,
  result: MissionResult,
  suspended: Suspended | null = null,
): Board {
  if (result.kind === 'exited') return { ...board, suspended };
  const completedIds = result.kind === 'completed' ? [...board.completedIds, missionId] : board.completedIds;
  return { assignedId: null, completedIds, suspended: null };
}

/**
 * Rejects the assigned mission and draws the next, avoiding the rejected one if possible.
 * null when there is nothing to reject.
 */
export function reject(
  board: Board,
  pool: readonly MissionDefinition[],
  random: () => number = Math.random,
): Board | null {
  const current = pool.find((m) => m.id === board.assignedId);
  if (!current?.rejectable) return null;
  const next = assign(pool, null, board.completedIds, random, current.id);
  return { ...board, assignedId: next?.id ?? null, suspended: null };
}

/**
 * Run before showing or entering a suspended mission: it may have failed while the player was
 * away, or an update may have made its saved map unloadable. `notice` tells the player.
 */
export function checkSuspended<S>(
  board: Board,
  mission: MissionModule<S>,
  now: number = Date.now(),
): { board: Board; notice: string | null } {
  const { suspended } = board;
  const { id, code } = mission.definition;
  if (!suspended || board.assignedId !== id) return { board, notice: null };
  if (!mission.canLoad(suspended.snapshot)) {
    return {
      board: { ...board, suspended: null },
      notice: `${code} changed in an update. Its map starts fresh, with no penalty.`,
    };
  }
  const reason = mission.failureWhileAway?.(suspended.snapshot, now - suspended.since);
  if (!reason) return { board, notice: null };
  const result: MissionResult = { kind: 'failed', reason };
  return { board: applyResult(board, id, result), notice: describeResult(result) };
}

export function describeResult(result: MissionResult): string {
  switch (result.kind) {
    case 'completed': return 'Mission completed.';
    case 'failed': return `Mission failed: ${result.reason}`;
    case 'dead': return `You died: ${result.cause}\nSomething brings you back.`;
    case 'exited': return 'You returned to base. The mission is suspended.';
  }
}

/**
 * Starts a visit, resuming `resume` if given. `onEnd` is called once, with the first accepted
 * result, after the mission is destroyed. SP, items, clues and saving arrive in US-007 to US-009.
 */
export function startRun<S>(
  mission: MissionModule<S>,
  surface: S,
  resume: Suspended | null,
  onEnd: (result: MissionResult, suspended: Suspended | null) => void,
): void {
  const { objectives, exitAllowed, version } = mission.definition;
  const done = new Set<string>(resume?.objectiveIds);
  let ended = false;
  let instance: MissionInstance | null = null;
  instance = mission.create(
    surface,
    { runType: 'normal', carried: [], ownedItemIds: [], snapshot: resume?.snapshot ?? null },
    {
      addClue() {},
      completeObjective: (id) => void done.add(id),
      collectTakeHome() {},
      consumeItem: () => false,
      requestAutosave() {},
      finish(result) {
        const unmet = objectives.some((o) => o.required && !done.has(o.id));
        if (ended || (result.kind === 'completed' && unmet)) return;
        if (result.kind === 'exited' && (!exitAllowed || !instance)) return;
        ended = true;
        let suspended: Suspended | null = null;
        if (result.kind === 'exited') {
          // Copied through JSON so nothing stays shared with the destroyed mission.
          const state = JSON.parse(JSON.stringify(instance!.saveState()));
          suspended = { snapshot: { missionVersion: version, state }, objectiveIds: [...done], since: Date.now() };
        }
        instance?.destroy();
        onEnd(result, suspended);
      },
    },
  );
  instance.start();
}
