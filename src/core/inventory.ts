/** Items, SP, storage, carried weight and shop. No Phaser imports. All values are (Proposed). */
import type { MissionDefinition, MissionResult } from './mission';

export const CAPACITY = 10;
export const START_SP = 100;

export interface Item {
  id: string;
  name: string;
  category: 'Tools' | 'Consumables' | 'Investigation Equipment' | 'Special Items';
  /** What it is. */
  description: string;
  /** What it lets the player do. */
  effect: string;
  weight: number;
  price: number;
  /** Consumables stack; permanent items are owned once. */
  stack: number;
  /** Take-home only: sold just to buy back one that was owned before. */
  buyBackOnly?: boolean;
}

export const ITEMS: readonly Item[] = [
  {
    id: 'chalk', name: 'Marking chalk', category: 'Consumables',
    description: 'A stick of bright A.R.C. field chalk.',
    effect: 'Mark walls and floors to track where you have been. One stick per mark.',
    weight: 1, price: 5, stack: 10,
  },
  {
    id: 'flashlight', name: 'Flashlight', category: 'Tools',
    description: 'A rugged hand torch for unlit sites.',
    effect: 'Lets you see and inspect dark areas.',
    weight: 2, price: 30, stack: 1,
  },
  {
    id: 'recorder', name: 'Audio recorder', category: 'Investigation Equipment',
    description: 'A pocket recorder issued to field staff.',
    effect: 'Captures sounds so you can study them for clues.',
    weight: 3, price: 50, stack: 1,
  },
  {
    id: 'camera', name: 'Field camera', category: 'Investigation Equipment',
    description: 'A heavy camera for documenting a site.',
    effect: 'Photographs details you may want to examine again.',
    weight: 5, price: 80, stack: 1,
  },
];

export type Bag = Readonly<Record<string, number>>;

export interface Player {
  sp: number;
  earned: number;
  spent: number;
  lost: number;
  highest: number;
  storage: Bag;
  carried: Bag;
  /** Take-home items ever owned. */
  ownedTakeHome: readonly string[];
}

export const newPlayer = (): Player => ({
  sp: START_SP, earned: 0, spent: 0, lost: 0, highest: START_SP, storage: {}, carried: {}, ownedTakeHome: [],
});

export const count = (bag: Bag, id: string) => bag[id] ?? 0;

function change(bag: Bag, id: string, by: number): Bag {
  const { [id]: had = 0, ...rest } = bag;
  return had + by > 0 ? { ...rest, [id]: had + by } : rest;
}

export const weight = (bag: Bag, items: readonly Item[] = ITEMS) =>
  items.reduce((sum, i) => sum + i.weight * count(bag, i.id), 0);

export const forSale = (player: Player, items: readonly Item[] = ITEMS) =>
  items.filter((i) => !i.buyBackOnly || player.ownedTakeHome.includes(i.id));

/** Storage lists only what the player has, in storage or carried. */
export const inStorage = (player: Player, items: readonly Item[] = ITEMS) =>
  items.filter((i) => count(player.storage, i.id) + count(player.carried, i.id) > 0);

export type Change = { ok: true; player: Player } | { ok: false; reason: string };
const no = (reason: string): Change => ({ ok: false, reason });

/** Bought items go to Storage. */
export function buy(player: Player, id: string, items: readonly Item[] = ITEMS): Change {
  const item = forSale(player, items).find((i) => i.id === id);
  if (!item) return no('Not for sale.');
  if (count(player.storage, id) + count(player.carried, id) >= item.stack) {
    return no(item.stack === 1 ? `You already own the ${item.name}.` : `You cannot hold more ${item.name}.`);
  }
  if (player.sp < item.price) return no('Not enough SP.');
  return {
    ok: true,
    player: { ...player, sp: player.sp - item.price, spent: player.spent + item.price, storage: change(player.storage, id, 1) },
  };
}

/** Moves one item from Storage to carried. */
export function take(player: Player, id: string, items: readonly Item[] = ITEMS): Change {
  const item = items.find((i) => i.id === id);
  if (!item || !count(player.storage, id)) return no('None in storage.');
  if (weight(player.carried, items) + item.weight > CAPACITY) return no('Too heavy to carry.');
  return { ok: true, player: { ...player, storage: change(player.storage, id, -1), carried: change(player.carried, id, 1) } };
}

export function stow(player: Player, id: string): Change {
  if (!count(player.carried, id)) return no('You are not carrying that.');
  return { ok: true, player: { ...player, carried: change(player.carried, id, -1), storage: change(player.storage, id, 1) } };
}

export function consume(player: Player, id: string): Change {
  if (!count(player.carried, id)) return no('You are not carrying that.');
  return { ok: true, player: { ...player, carried: change(player.carried, id, -1) } };
}

/**
 * Applies a result's SP and item effects. `away` marks a failure while the player was at
 * base, where no item is taken (GDD 5.2).
 */
export function settle(
  player: Player,
  mission: MissionDefinition,
  result: MissionResult,
  done: readonly string[] = [],
  collected: readonly string[] = [],
  away = false,
): Player {
  if (result.kind === 'exited') return player;
  if (result.kind === 'completed') {
    const reward = mission.objectives
      .filter((o) => done.includes(o.id))
      .reduce((sum, o) => sum + o.rewardSp, mission.rewards.baseSp);
    const found = collected.filter((id) => !player.ownedTakeHome.includes(id));
    const sp = player.sp + reward;
    return {
      ...player,
      sp,
      earned: player.earned + reward,
      highest: Math.max(player.highest, sp),
      storage: found.reduce((bag, id) => change(bag, id, 1), player.storage),
      ownedTakeHome: [...player.ownedTakeHome, ...found],
    };
  }
  const { deathSp, failureSp, failureItemIds } = mission.penalties;
  const loss = Math.min(player.sp, result.kind === 'dead' ? deathSp : failureSp);
  let carried: Bag = player.carried;
  if (result.kind === 'dead') carried = {};
  else if (!away) carried = Object.fromEntries(Object.entries(carried).filter(([id]) => !failureItemIds.includes(id)));
  return { ...player, sp: player.sp - loss, lost: player.lost + loss, carried };
}
