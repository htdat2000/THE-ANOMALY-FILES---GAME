import { describe, expect, it } from 'vitest';
import {
  CONTRACT_VERSION,
  type EnterContext,
  type MissionHost,
  type MissionModule,
  type MissionResult,
} from '../src/core/mission';

/** Smallest mission that satisfies the contract. */
const fixture: MissionModule = {
  definition: {
    contractVersion: CONTRACT_VERSION,
    id: 'm000', code: 'AF-000', name: 'Fixture', version: '1', anomalyId: 'a000',
    difficulty: 'easy', type: 'Investigation', description: '', briefing: '',
    exitAllowed: true, rejectable: true, requiredItemIds: [], takeHomeItemIds: [],
    objectives: [], rewards: { baseSp: 0 },
    penalties: { deathSp: 0, failureSp: 0, failureItemIds: [] },
  },
  canLoad: (snapshot) => snapshot.missionVersion === '1',
  create(_surface, context, host) {
    let doorOpen = (context.snapshot?.state as { doorOpen?: boolean } | undefined)?.doorOpen ?? false;
    return {
      start() {}, destroy() {},
      useItem(itemId) {
        if (itemId !== 'key' || !host.consumeItem(itemId)) return false;
        doorOpen = true;
        host.requestAutosave();
        return true;
      },
      saveState: () => ({ doorOpen }),
    };
  },
};

const host = (results: MissionResult[] = []): MissionHost => ({
  addClue() {}, completeObjective() {}, collectTakeHome() {}, requestAutosave() {},
  consumeItem: () => true,
  finish: (result) => void results.push(result),
});

const enter: EnterContext = { runType: 'normal', carried: [{ itemId: 'key', quantity: 1 }], ownedItemIds: [], snapshot: null };

describe('mission contract', () => {
  it('restores saved state through a JSON round trip', () => {
    const first = fixture.create(null, enter, host());
    expect(first.useItem('key')).toBe(true);
    const snapshot = { missionVersion: '1', state: JSON.parse(JSON.stringify(first.saveState())) };
    expect(fixture.canLoad(snapshot)).toBe(true);
    const second = fixture.create(null, { ...enter, snapshot }, host());
    expect(second.saveState()).toEqual({ doorOpen: true });
  });

  it('refuses state from another mission version', () => {
    expect(fixture.canLoad({ missionVersion: '0', state: {} })).toBe(false);
  });
});
