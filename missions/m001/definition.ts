import type { MissionDefinition } from '../../src/core/mission';

const objective = (id: string, name: string, required: boolean, rewardSp: number) =>
  ({ id, name, description: name, required, rewardSp });

export const m001: MissionDefinition = {
  contractVersion: 1,
  id: 'm001', code: 'AF-001', name: 'The Last Guest', version: '2', anomalyId: 'a001',
  difficulty: 'easy', type: 'Investigation / Survival',
  description: 'A closed roadside motel that keeps appearing in missing-person files.',
  briefing:
    'It has no staff or management, yet its guest registration system is still adding entries. ' +
    'Investigate the property, recover the original guest registry and bring back any related evidence. ' +
    'Avoid unnecessary damage.',
  exitAllowed: true, rejectable: true,
  requiredItemIds: [], takeHomeItemIds: [],
  objectives: [
    objective('investigate', 'Investigate the motel', true, 0),
    objective('registry', 'Recover the original registry', true, 0),
    objective('rule', 'Find the pattern', false, 10),
    objective('tape', 'Recover extra evidence', false, 10),
  ],
  rewards: { baseSp: 30 },
  penalties: { deathSp: 10, failureSp: 0, failureItemIds: [] },
};
