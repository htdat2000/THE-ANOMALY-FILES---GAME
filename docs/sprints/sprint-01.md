# SPR-01: anomaly-files

**Dates:** 2026-12-28 to 2027-01-03 | **Status:** Active
**Goal:** mission 001 can be passed and failed, with its clues and record kept.
**Capacity:** 1 PO + Claude, 4 h/day, 4 days (1 Jan off, assumed) | velocity reference: 31 (one sprint only) | committed: 11 pts, stretch 3
**Retro actions carried in:** verify on full repo; concrete criteria first.

## Sprint backlog
| Story | Title | Points | Status | Stretch? | Depends on |
|---|---|---|---|---|---|
| US-009 | Clue journal, anomaly database | 3 | Done | No | US-008 |
| US-010 | Design mission 001 on paper | 3 | Done | No | US-002 |
| US-011 | Build mission 001 | 5 | In Sprint | No | US-010 |
| US-012 | Playtest and tune | 3 | In Sprint | Yes | US-011, another player |

| US-013 | New game (added 2026-12-29, PO request) | 1 | Done | No | US-007 |

| US-014 | Journal during a mission (added 2026-12-29, PO approved) | 1 | Done | No | US-009 |

## Acceptance criteria (full text in the backlog)
- US-009: a clue found in a mission shows its text in the journal and survives death, failure, reject and reload; entering marks the anomaly Encountered with limited info; passing unlocks the full record; old saves still load (save version 3).
- US-010: DESIGN.md filled in; every deadly rule has a warning sign and a reachable clue; PO approves.
- US-011: passable and failable using only the contract; exit, resume, reject and death behave as designed; m000 removed from the pool.
- US-012: one other person plays it; findings logged as backlog items.

## Tasks and risks
- US-009: T1 save v3 and clue/anomaly data with tests (0.5d), T2 journal and database views (0.5d).
- US-010: done early; design approved before US-009 was built.
- US-011: T1 logic and tests (0.5d), T2 view and browser play (0.5-1d).
- Risk: mission 001 may need in-mission item use, journal or quit, which no story covers. Keep the design free of them, or add a story and swap out scope.
- Cut first: US-012, then mission 001 polish and size.

## Progress log (newest first)
| Date | Chat | Update | Blockers |
|---|---|---|---|
| 2026-12-30 | close | US-009, 013, 014 Done | none |
| 2026-12-28 | US-010 | Plan, design and SP values approved | none |
| 2026-12-28 | SPR-01 planning | Plan proposed | PO confirmation, mission idea |
