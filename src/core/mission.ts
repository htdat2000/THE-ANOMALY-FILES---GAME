/** Mission contract v1. Rules of use: missions/CONTRACT.md. Keep this file free of Phaser imports. */
export const CONTRACT_VERSION = 1;

export type JsonValue =
  | null | boolean | number | string
  | JsonValue[]
  | { [key: string]: JsonValue };

export type Difficulty = 'easy' | 'normal' | 'hard';
export type RunType = 'normal' | 'replay';

export interface Objective {
  id: string;
  name: string;
  description: string;
  required: boolean;
  rewardSp: number;
}

export interface MissionDefinition {
  contractVersion: typeof CONTRACT_VERSION;
  id: string;
  code: string;
  name: string;
  /** Change it whenever saved state from an older build may no longer load. */
  version: string;
  anomalyId: string;
  difficulty: Difficulty;
  type: string;
  description: string;
  briefing: string;
  exitAllowed: boolean;
  rejectable: boolean;
  requiredItemIds: string[];
  takeHomeItemIds: string[];
  objectives: Objective[];
  rewards: { baseSp: number };
  penalties: { deathSp: number; failureSp: number; failureItemIds: string[] };
}

export interface CarriedItem {
  itemId: string;
  quantity: number;
}

export interface Snapshot {
  missionVersion: string;
  state: JsonValue;
}

export interface EnterContext {
  runType: RunType;
  carried: readonly CarriedItem[];
  /** Take-home items the player has ever owned. Do not place them again. */
  ownedItemIds: readonly string[];
  /** null on a first visit. */
  snapshot: Snapshot | null;
}

export type MissionResult =
  | { kind: 'completed' }
  | { kind: 'failed'; reason: string }
  | { kind: 'dead'; cause: string }
  | { kind: 'exited' };

/** Services core gives a running mission. Update your own state BEFORE calling: core may save at once. */
export interface MissionHost {
  addClue(clue: { id: string; text: string }): void;
  completeObjective(objectiveId: string): void;
  collectTakeHome(itemId: string): void;
  /** false if the player does not carry it. */
  consumeItem(itemId: string): boolean;
  requestAutosave(): void;
  /** Core accepts the first result of a visit and ignores later ones. */
  finish(result: MissionResult): void;
}

export interface MissionInstance {
  start(): void;
  /** Player used a carried item on whatever is targeted. false = nothing reacted. */
  useItem(itemId: string): boolean;
  saveState(): JsonValue;
  destroy(): void;
}

/** Surface is what a mission draws on (the Phaser game in the app). */
export interface MissionModule<Surface = unknown> {
  definition: MissionDefinition;
  /** Whether state saved by the given version can be loaded by this one. */
  canLoad(snapshot: Snapshot): boolean;
  /** Builds the visit, restoring context.snapshot if present. */
  create(surface: Surface, context: EnterContext, host: MissionHost): MissionInstance;
  /** For suspended missions that can fail while the player is at base. */
  failureWhileAway?(snapshot: Snapshot, awayMs: number): string | null;
}
