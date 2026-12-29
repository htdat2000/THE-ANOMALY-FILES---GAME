/** Runs one mission visit and applies its result to the board. No Phaser imports. */
import { assign } from './assignment';
import { consume, newPlayer, settle, type Player } from './inventory';
import type { MissionDefinition, MissionInstance, MissionModule, MissionResult, Snapshot } from './mission';

/** What core keeps for an unfinished run. */
export interface Suspended {
  snapshot: Snapshot;
  objectiveIds: readonly string[];
  /** Take-home items found so far; kept only if the run is completed. */
  collected?: readonly string[];
  /** Time of the snapshot, ms. */
  since: number;
  /** Set on autosaves made during a visit: a reload resumes inside the mission. */
  inside?: boolean;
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
 * away, or an update may have made its saved map unloadable. `notice` tells the player, and
 * `failure` is set so the caller can apply its penalty.
 */
export function checkSuspended<S>(
  board: Board,
  mission: MissionModule<S>,
  now: number = Date.now(),
): { board: Board; notice: string | null; failure?: MissionResult } {
  const { suspended } = board;
  const { id, code } = mission.definition;
  if (!suspended || board.assignedId !== id) return { board, notice: null };
  if (!mission.canLoad(suspended.snapshot)) {
    return {
      board: { ...board, suspended: null },
      notice: `${code} changed in an update. Its map starts fresh, with no penalty.`,
    };
  }
  // A player whose tab closed mid-visit was never away.
  const reason = suspended.inside ? null : mission.failureWhileAway?.(suspended.snapshot, now - suspended.since);
  if (!reason) return { board, notice: null };
  const failure: MissionResult = { kind: 'failed', reason };
  return { board: applyResult(board, id, failure), notice: describeResult(failure), failure };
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
 * Starts a visit, resuming `resume` if given. `onSave` receives each autosave. `onEnd` is called
 * once, with the first accepted result, after the mission is destroyed. Both receive the player
 * so progress and items are written together.
 */
export function startRun<S>(
  mission: MissionModule<S>,
  surface: S,
  resume: Suspended | null,
  onEnd: (result: MissionResult, suspended: Suspended | null, player: Player) => void,
  onSave: (progress: Suspended, player: Player) => void = () => {},
  initial: Player = newPlayer(),
  onClue: (clue: { id: string; text: string }) => void = () => {},
): void {
  const { objectives, exitAllowed, version, takeHomeItemIds } = mission.definition;
  const done = new Set<string>(resume?.objectiveIds);
  const found = new Set<string>(resume?.collected);
  let player = initial;
  let ended = false;
  let instance: MissionInstance | null = null;
  // Copied through JSON so nothing stays shared with the mission.
  const capture = (): Suspended => ({
    snapshot: { missionVersion: version, state: JSON.parse(JSON.stringify(instance!.saveState())) },
    objectiveIds: [...done],
    collected: [...found],
    since: Date.now(),
  });
  const autosave = () => {
    if (instance && !ended) onSave({ ...capture(), inside: true }, player);
  };
  instance = mission.create(
    surface,
    {
      runType: 'normal',
      carried: Object.entries(player.carried).map(([itemId, quantity]) => ({ itemId, quantity })),
      ownedItemIds: player.ownedTakeHome,
      snapshot: resume?.snapshot ?? null,
    },
    {
      addClue: (clue) => {
        if (ended) return;
        onClue(clue);
        autosave();
      },
      completeObjective: (id) => {
        done.add(id);
        autosave();
      },
      collectTakeHome: (id) => {
        if (!takeHomeItemIds.includes(id) || player.ownedTakeHome.includes(id)) return;
        found.add(id);
        autosave();
      },
      consumeItem: (id) => {
        const used = consume(player, id);
        if (ended || !used.ok) return false;
        player = used.player;
        autosave();
        return true;
      },
      requestAutosave: autosave,
      finish(result) {
        const unmet = objectives.some((o) => o.required && !done.has(o.id));
        if (ended || (result.kind === 'completed' && unmet)) return;
        if (result.kind === 'exited' && (!exitAllowed || !instance)) return;
        ended = true;
        const suspended = result.kind === 'exited' ? capture() : null;
        instance?.destroy();
        onEnd(result, suspended, settle(player, mission.definition, result, [...done], [...found]));
      },
    },
  );
  instance.start();
  autosave(); // entry
}
