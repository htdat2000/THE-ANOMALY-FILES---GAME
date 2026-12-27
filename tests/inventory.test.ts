import { describe, expect, it } from 'vitest';
import { m000 } from '../missions/m000/definition';
import { CAPACITY, ITEMS, START_SP, buy, inStorage, newPlayer, settle, stow, take, weight, type Change, type Item } from '../src/core/inventory';
import type { MissionHost, MissionModule } from '../src/core/mission';
import { startRun } from '../src/core/run';
import { newSave, parseSave, serializeSave } from '../src/core/save';

const ok = (c: Change) => {
  if (!c.ok) throw new Error(c.reason);
  return c.player;
};
const stocked = () => ({ ...newPlayer(), storage: { chalk: 3, camera: 1, recorder: 1, flashlight: 1 }, carried: {} });

describe('shop and weight', () => {
  it('buys into storage and refuses what cannot be bought', () => {
    const p = ok(buy(newPlayer(), 'flashlight'));
    expect([p.sp, p.spent, p.storage, p.carried]).toEqual([START_SP - 30, 30, { flashlight: 1 }, {}]);
    expect(buy(p, 'flashlight').ok).toBe(false);
    expect(buy({ ...p, sp: 4 }, 'chalk').ok).toBe(false);
  });

  it('lists only owned items in storage, stored or carried', () => {
    expect(inStorage(newPlayer())).toEqual([]);
    const p = { ...newPlayer(), storage: { camera: 1 }, carried: { chalk: 2 } };
    expect(inStorage(p).map((i) => i.id)).toEqual(['chalk', 'camera']);
  });

  it('blocks going over capacity', () => {
    let p = ok(take(ok(take(ok(take(stocked(), 'camera')), 'recorder')), 'flashlight'));
    expect(weight(p.carried)).toBe(CAPACITY);
    expect(take(p, 'chalk').ok).toBe(false);
    p = ok(stow(p, 'camera'));
    expect(take(p, 'chalk').ok).toBe(true);
  });

  it('sells a take-home item only after it was owned', () => {
    const items: Item[] = [...ITEMS, { id: 'key', name: 'Key', category: 'Special Items', description: '', effect: '', weight: 1, price: 10, stack: 1, buyBackOnly: true }];
    expect(buy(newPlayer(), 'key', items).ok).toBe(false);
    expect(buy({ ...newPlayer(), ownedTakeHome: ['key'] }, 'key', items).ok).toBe(true);
  });
});

describe('results', () => {
  const p = { ...stocked(), sp: 4, storage: { camera: 1 }, carried: { flashlight: 1, chalk: 2 } };
  const mission = { ...m000, penalties: { ...m000.penalties, failureItemIds: ['chalk'] } };

  it('loses everything carried on death, never storage or negative SP', () => {
    const after = settle(p, mission, { kind: 'dead', cause: '' });
    expect([after.sp, after.lost, after.carried, after.storage]).toEqual([0, 4, {}, { camera: 1 }]);
  });

  it('takes only listed items on failure, and none while away', () => {
    const failed = { kind: 'failed', reason: '' } as const;
    expect(settle(p, mission, failed).carried).toEqual({ flashlight: 1 });
    expect(settle(p, mission, failed, [], [], true).carried).toEqual(p.carried);
  });

  it('pays and stores new take-home items on completion', () => {
    const after = settle(p, mission, { kind: 'completed' }, ['report'], ['key']);
    expect([after.sp, after.earned, after.storage.key, after.ownedTakeHome]).toEqual([24, 20, 1, ['key']]);
  });
});

describe('during a visit', () => {
  it('saves a used item at once', () => {
    let host!: MissionHost;
    const mission: MissionModule<null> = {
      definition: m000,
      canLoad: () => true,
      create: (_s, _c, h) => {
        host = h;
        return { start() {}, useItem: () => false, saveState: () => ({}), destroy() {} };
      },
    };
    const seen: unknown[] = [];
    startRun(mission, null, null, () => {}, (_s, p) => seen.push(p.carried), { ...newPlayer(), carried: { chalk: 1 } });
    expect([host.consumeItem('chalk'), host.consumeItem('chalk')]).toEqual([true, false]);
    expect(seen).toEqual([{ chalk: 1 }, {}]);
  });
});

describe('save migration', () => {
  it('reads a version 1 save and rejects a bad inventory', () => {
    const { player: _, ...old } = newSave('p');
    expect(parseSave(JSON.stringify({ ...old, saveVersion: 1 }))?.player).toEqual(newPlayer());
    const bad = { ...newSave('p'), player: { ...newPlayer(), sp: -1 } };
    expect(parseSave(serializeSave(bad))).toBeNull();
  });
});
