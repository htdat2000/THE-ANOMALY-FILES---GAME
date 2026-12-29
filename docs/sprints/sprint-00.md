# SPR-00: anomaly-files

**Dates:** 2026-12-21 to 2026-12-27 | **Status:** Closed
**Goal:** stack confirmed, contract final, empty game runs. **Met.**
Written after the sprint from the state file and log.

## Review
| Story | Points | Result |
|---|---|---|
| US-001 | 2 | Accepted |
| US-002 | 3 | Accepted |
| US-003 (pulled in) | 3 | Accepted |
| US-004 (pulled in) | 3 | Accepted |
| US-005 (pulled in) | 5 | Accepted |
| US-006 (pulled in) | 5 | Accepted |
| US-007 (pulled in) | 5 | Accepted |
| US-008 (pulled in) | 5 | Accepted |

**Points accepted (velocity):** 31 (5 planned, 26 pulled in) | **New backlog items:** none added; gaps listed below.

Gaps:
- Core never calls a mission's `useItem`: there is no in-mission "use on object" control (GDD 3.13).
- `addClue` is an empty stub (belongs to US-009).
- CHANGELOG had no US-008 entry (added with this review).

## Retro
- Went well: eight small stories, each tried by the PO.
- Not well: US-007 and US-008 builds were not run in a browser before PO testing; US-008 checks used a partial copy; acceptance criteria are one generic line.
- Actions:
  1. Claude, SPR-01: run typecheck, tests and build on the full repo, or list it as not verified.
  2. Claude + PO, SPR-01: write concrete acceptance criteria before starting a story.
