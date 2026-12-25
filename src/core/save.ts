/** The only module that reads or writes saved progress. No Phaser imports. */
import { EMPTY_BOARD, type Board } from './run';

export const SAVE_VERSION = 1;
export const SAVE_KEY = 'anomaly-files.save';
/** An unreadable save is copied here before anything can overwrite it. */
export const BACKUP_KEY = 'anomaly-files.save.unreadable';

export interface SaveData {
  saveVersion: typeof SAVE_VERSION;
  playerId: string;
  savedAt: number;
  board: Board;
}

export type Store = Pick<Storage, 'getItem' | 'setItem'>;

export function newSave(playerId: string = crypto.randomUUID()): SaveData {
  return { saveVersion: SAVE_VERSION, playerId, savedAt: Date.now(), board: EMPTY_BOARD };
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isStrings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === 'string');

function isBoard(b: unknown): b is Board {
  if (!isObject(b) || !isStrings(b.completedIds)) return false;
  if (b.assignedId !== null && typeof b.assignedId !== 'string') return false;
  const s = b.suspended;
  if (s === null) return true;
  return (
    b.assignedId !== null && isObject(s) && isStrings(s.objectiveIds) && Number.isFinite(s.since) &&
    (s.inside === undefined || typeof s.inside === 'boolean') &&
    isObject(s.snapshot) && typeof s.snapshot.missionVersion === 'string' && s.snapshot.state !== undefined
  );
}

/** Validates text from the browser or an imported file. null if it is not a save we can read. */
export function parseSave(text: string): SaveData | null {
  try {
    const d: unknown = JSON.parse(text);
    if (!isObject(d) || d.saveVersion !== SAVE_VERSION) return null;
    if (typeof d.playerId !== 'string' || !Number.isFinite(d.savedAt) || !isBoard(d.board)) return null;
    return d as unknown as SaveData;
  } catch {
    return null;
  }
}

export const serializeSave = (data: SaveData) => JSON.stringify(data, null, 2);

/** Drops an assignment whose mission no longer exists, with its saved map. */
export function reconcile(board: Board, missionIds: readonly string[]): Board {
  if (board.assignedId === null || missionIds.includes(board.assignedId)) return board;
  return { ...board, assignedId: null, suspended: null };
}

export function loadSave(store: Store | null): { data: SaveData; problem: string | null } {
  try {
    if (!store) throw new Error('no storage');
    const text = store.getItem(SAVE_KEY);
    if (text === null) return { data: newSave(), problem: null };
    const data = parseSave(text);
    if (data) return { data, problem: null };
    store.setItem(BACKUP_KEY, text);
    return { data: newSave(), problem: 'The saved game could not be read. A copy was kept and a new game started.' };
  } catch {
    return { data: newSave(), problem: 'This browser is blocking storage. Progress will not survive a reload.' };
  }
}

/** false if the browser refused the write. */
export function writeSave(store: Store | null, data: SaveData): boolean {
  try {
    if (!store) return false;
    store.setItem(SAVE_KEY, serializeSave(data));
    return true;
  } catch {
    return false;
  }
}

/** localStorage, or null where the browser forbids even touching it. */
export function browserStore(): Store | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
