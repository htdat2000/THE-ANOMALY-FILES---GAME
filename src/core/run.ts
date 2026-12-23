/** Runs one mission visit and applies its result to the board. No Phaser imports. */
import type { MissionInstance, MissionModule, MissionResult } from './mission';

export interface Board {
  assignedId: string | null;
  completedIds: readonly string[];
}

export const EMPTY_BOARD: Board = { assignedId: null, completedIds: [] };

/** Completed leaves the pool; failed and dead return to it. Either way the next draw is due. */
export function applyResult(board: Board, missionId: string, result: MissionResult): Board {
  if (result.kind === 'exited') return board; // suspension: US-006
  const completedIds = result.kind === 'completed' ? [...board.completedIds, missionId] : board.completedIds;
  return { assignedId: null, completedIds };
}

export function describeResult(result: MissionResult): string {
  switch (result.kind) {
    case 'completed': return 'Mission completed.';
    case 'failed': return `Mission failed: ${result.reason}`;
    case 'dead': return `You died: ${result.cause}\nSomething brings you back.`;
    case 'exited': return 'You returned to base.';
  }
}

/**
 * Starts a first visit. `onEnd` is called once, with the first accepted result,
 * after the mission is destroyed. SP, items, clues and saving arrive in US-007 to US-009.
 */
export function startRun<S>(
  mission: MissionModule<S>,
  surface: S,
  onEnd: (result: MissionResult) => void,
): void {
  const done = new Set<string>();
  let ended = false;
  let instance: MissionInstance | null = null;
  instance = mission.create(
    surface,
    { runType: 'normal', carried: [], ownedItemIds: [], snapshot: null },
    {
      addClue() {},
      completeObjective: (id) => void done.add(id),
      collectTakeHome() {},
      consumeItem: () => false,
      requestAutosave() {},
      finish(result) {
        const { objectives } = mission.definition;
        const unmet = objectives.some((o) => o.required && !done.has(o.id));
        if (ended || (result.kind === 'completed' && unmet)) return;
        ended = true;
        instance?.destroy();
        onEnd(result);
      },
    },
  );
  instance.start();
}
