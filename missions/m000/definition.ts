import type { MissionDefinition } from '../../src/core/mission';

/** Placeholder for testing the mission loop. Not mission 001. */
export const m000: MissionDefinition = {
  contractVersion: 1,
  id: 'm000', code: 'AF-000', name: 'Training Room', version: '1', anomalyId: 'a000',
  difficulty: 'easy', type: 'Investigation',
  description: 'A sealed A.R.C. training room.',
  briefing: 'Enter, look around, and report back.',
  exitAllowed: true, rejectable: true,
  requiredItemIds: [], takeHomeItemIds: [],
  objectives: [{ id: 'report', name: 'Report', description: 'File the report.', required: true, rewardSp: 0 }],
  rewards: { baseSp: 20 },
  penalties: { deathSp: 10, failureSp: 5, failureItemIds: [] },
};
