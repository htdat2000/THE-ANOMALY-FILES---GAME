/** Motel map and rules. No Phaser imports. */
import { PLAYER_HALF, PLAYER_SPEED, TILE } from '../../src/core/base';

type Point = { x: number; y: number };
export type Marked = 'r3' | 'r7' | 'r12';
export interface State {
  x: number; y: number; elapsed: number;
  opened: string[]; found: string[]; clues: string[];
  /** ms since the first knock, per marked door. */
  knocks: Partial<Record<Marked, number>>;
  near12: boolean;
}

export const HANDLE_FROM = 2500;
/** The handle pauses, then starts again. Always at the same times. */
export const PAUSE_FROM = HANDLE_FROM + 6000;
export const PAUSE_TO = PAUSE_FROM + 2000;
export const HANDLE_STOPS = PAUSE_TO + 4000;

const at = (col: number, row: number): Point => ({ x: (col + 0.5) * TILE, y: (row + 0.5) * TILE });
type Rect = [col: number, row: number, w: number, h: number];
export const FLOOR: Rect[] = [
  [1, 12, 8, 5], [4, 10, 2, 2], [1, 5, 8, 5], [9, 8, 1, 2], [10, 8, 21, 2], // lot, entrance, reception, corridor
  [11, 3, 3, 4], [15, 3, 3, 4], [19, 3, 3, 4], [23, 3, 3, 4], [27, 3, 3, 4], // rooms 1-5
  [11, 11, 3, 4], [15, 11, 3, 4], [19, 11, 3, 4], [23, 11, 3, 4], [27, 11, 3, 4], // 6, 7, laundry, 12, office
  [20, 10, 1, 1], // laundry doorway
];
export const DOORS: Record<string, { label: string; col: number; row: number }> = {
  r1: { label: 'Room 1', col: 12, row: 7 }, r2: { label: 'Room 2', col: 16, row: 7 },
  r3: { label: 'Room 3', col: 20, row: 7 }, r4: { label: 'Room 4', col: 24, row: 7 },
  r5: { label: 'Room 5', col: 28, row: 7 }, r6: { label: 'Room 6', col: 12, row: 10 },
  r7: { label: 'Room 7', col: 16, row: 10 }, r12: { label: 'Room 12', col: 24, row: 10 },
  office: { label: "Manager's office", col: 28, row: 10 },
};
export const SPOTS = {
  car: { label: 'Car', ...at(2, 14) },
  complaint: { label: 'Faded comment card', ...at(3, 5) },
  guestbook: { label: 'Guest book', ...at(6, 5) },
  computer: { label: 'Computer', ...at(1, 8) },
  clipboard: { label: 'Clipboard', ...at(20, 14) },
  key: { label: 'Key', ...at(16, 14) },
  registry: { label: 'Old registry', ...at(27, 14) },
  cassette: { label: 'Cassette', ...at(29, 14) },
};
export type SpotId = keyof typeof SPOTS;

const CLUES: Partial<Record<SpotId, { id: string; text: string }>> = {
  complaint: { id: 'C1', text: "[A yellowed comment card, stamped years before the motel closed] \"Someone knocked again. Not at my door. From the other side of it, inside, and I had the only key. Always three, evenly spaced. The first night I went straight in to look. My husband did. I mean I travelled alone.\"" },
  clipboard: { id: 'C2', text: "MAINTENANCE. \"Rm 12 hardware again. Nothing wrong with it. New girl: finish your smoke before you touch it. If the brass is busy, so is whoever's holding it. Spare office key is in 7, if 7 lets you.\"" },
  cassette: { id: 'C3', text: "[Tape, a man whispering] \"...that's three. No, leave it. I can see it turning. It wants me to think... [long silence] ...still going. Wait. [silence] There. Now it's only a door.\"" },
};

export const newState = (): State => ({
  ...at(5, 14), elapsed: 0, opened: [], found: [], clues: [], knocks: {}, near12: false,
});

/** Visibly moving. */
export const handleMoving = (t: number | undefined) =>
  t !== undefined && t >= HANDLE_FROM && t < HANDLE_STOPS && !(t >= PAUSE_FROM && t < PAUSE_TO);

/** Whether the player is wholly inside the room behind a door. */
export function inside(s: State, id: string): boolean {
  const d = DOORS[id]!;
  const deep = d.row === 7 ? s.y + PLAYER_HALF <= d.row * TILE : s.y - PLAYER_HALF >= (d.row + 1) * TILE;
  return deep && Math.abs(s.x - (d.col + 0.5) * TILE) < 1.5 * TILE && Math.abs(s.y - (d.row + 0.5) * TILE) < 5 * TILE;
}

export function isWall(s: State, col: number, row: number): boolean {
  if (FLOOR.some(([c, r, w, h]) => col >= c && col < c + w && row >= r && row < r + h)) return false;
  return !s.opened.some((id) => DOORS[id]?.col === col && DOORS[id]?.row === row);
}

function fits(s: State, x: number, y: number) {
  const e = PLAYER_HALF - 0.001;
  return [-e, e].every((ox) => [-e, e].every((oy) => !isWall(s, Math.floor((x + ox) / TILE), Math.floor((y + oy) / TILE))));
}

const distance = (s: State, p: Point) => Math.hypot(s.x - p.x, s.y - p.y);
const doorDistance = (s: State, id: string) => distance(s, at(DOORS[id]!.col, DOORS[id]!.row));

/** Moves, advances knocks and starts new ones. Changes `s`; returns the doors that began knocking. */
export function step(s: State, dirX: number, dirY: number, ms: number): Marked[] {
  const length = Math.hypot(dirX, dirY);
  if (length) {
    const d = (PLAYER_SPEED * ms) / 1000;
    const steps = Math.ceil(d);
    for (let i = 0; i < steps; i++) {
      const x = s.x + (dirX / length) * (d / steps);
      if (fits(s, x, s.y)) s.x = x;
      const y = s.y + (dirY / length) * (d / steps);
      if (fits(s, s.x, y)) s.y = y;
    }
  }
  s.elapsed += ms;
  const started: Marked[] = [];
  for (const id of ['r3', 'r7', 'r12'] as const) {
    const t = s.knocks[id];
    if (t !== undefined) s.knocks[id] = Math.min(t + ms, HANDLE_STOPS);
    const near = doorDistance(s, id) <= 2.2 * TILE;
    const first = t === undefined && (id !== 'r3' || s.found.includes('registry'));
    const again = id === 'r12' && !s.near12 && (t ?? 0) >= HANDLE_STOPS;
    // Going in before the handle is done: the door slams and the knocks start over.
    const trapped = s.opened.includes(id) && t !== undefined && t < HANDLE_STOPS && inside(s, id);
    if (trapped) s.opened = s.opened.filter((o) => o !== id);
    if (trapped || (near && !inside(s, id) && !s.opened.includes(id) && (first || again))) {
      s.knocks[id] = 0;
      started.push(id);
    }
    if (id === 'r12') s.near12 = near;
  }
  return started;
}

export type Target = { kind: 'door'; id: string; label: string } | { kind: 'spot'; id: SpotId; label: string };

export function target(s: State): Target | null {
  const all: { t: Target; d: number }[] = [];
  for (const [id, door] of Object.entries(DOORS)) {
    if (!s.opened.includes(id)) all.push({ t: { kind: 'door', id, label: door.label }, d: doorDistance(s, id) });
  }
  for (const id of Object.keys(SPOTS) as SpotId[]) {
    if (!s.found.includes(id)) all.push({ t: { kind: 'spot', id, label: SPOTS[id].label }, d: distance(s, SPOTS[id]) });
  }
  return all.filter((a) => a.d <= 1.3 * TILE).sort((a, b) => a.d - b.d)[0]?.t ?? null;
}

export interface Outcome {
  message: string;
  clue?: { id: string; text: string };
  objectives?: string[];
  dead?: string;
  car?: boolean;
}

export function interact(s: State): Outcome | null {
  const t = target(s);
  if (!t) return null;
  if (t.kind === 'door') {
    const knock = s.knocks[t.id as Marked];
    // Outside, the door may be opened during the knocks. Shut inside, it may not.
    const busy = knock !== undefined && knock < HANDLE_STOPS;
    if (busy && (knock >= HANDLE_FROM || inside(s, t.id))) {
      return { message: '', dead: 'you opened the door before the handle was done' };
    }
    const openable =
      t.id === 'r7' || t.id === 'r12' || (t.id === 'r3' && knock !== undefined) ||
      (t.id === 'office' && s.found.includes('key'));
    if (!openable) return { message: 'Locked.' };
    s.opened.push(t.id);
    return { message: `${t.label} is open.` };
  }
  if (t.id === 'car') return { message: '', car: true };
  if (t.id === 'computer') return { message: 'A new registration appears. No network cable is connected.' };
  if (t.id === 'guestbook') {
    s.found.push(t.id);
    return { message: 'You sign the guest book.', objectives: ['investigate'] };
  }
  const clue = CLUES[t.id];
  // Papers stay where they are so they can be read again.
  if (t.id !== 'complaint' && t.id !== 'clipboard') s.found.push(t.id);
  if (!clue) return { message: `Taken: ${t.label.toLowerCase()}.` };
  if (!s.clues.includes(clue.id)) s.clues.push(clue.id);
  return { message: `"${clue.text}"`, clue, objectives: s.clues.length >= 2 ? ['rule'] : [] };
}

/** What "End assignment" does. null = not allowed yet. */
export function ending(s: State): { completed: boolean; objectives: string[] } | null {
  if (!s.found.includes('registry')) return { completed: false, objectives: [] };
  if (!s.found.includes('guestbook')) return null;
  return { completed: true, objectives: ['registry', ...(s.found.includes('cassette') ? ['tape'] : [])] };
}
