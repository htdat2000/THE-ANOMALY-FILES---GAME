import type { Anomaly } from '../../src/core/records';

export const a000: Anomaly = {
  id: 'a000', designation: 'ARC-000',
  limited: 'A training exercise is in progress.',
  full: {
    name: 'Training Target', classification: 'Simulation / None',
    background: 'A drill used by A.R.C. to check new field staff.',
    rules: 'Do not touch the red light.', notes: [],
  },
};
