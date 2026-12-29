import type { Anomaly } from '../../src/core/records';

export const a001: Anomaly = {
  id: 'a001', designation: 'ARC-001',
  limited: 'Something is present in a closed roadside motel.',
  full: {
    name: 'The Night Clerk', classification: 'Intelligent Presence / Threat Low',
    background: 'An unidentified presence in an abandoned motel. Its origin and link to the missing guests are unknown.',
    rules: 'It knocks three times from inside a guest room, then tries the handle. A door must stay shut until the handle is still.',
    notes: [
      'Seen only as a silhouette, never confirmed.',
      'The registry has entries dated after closure. One names an unidentified person.',
    ],
  },
};
