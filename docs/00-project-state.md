# anomaly-files: Project State

**Revision:** 2 | **Updated:** 2026-12-21 | **By chat:** US-001 build | **Status:** Sprint 0
> Single source of truth. Read first, update last, keep to about one page. No secrets or end-user personal data: say where they live and their variable names.

## 1. Product and stack
Single-player browser supernatural mystery. MVP: base + full mission loop + mission 001.
Stack (ADR-0001): TypeScript, Vite, Phaser 4, Vitest, browser save. GDD: docs/05-gdd.md (v0.5).

## 2. Current sprint
SPR-00 (from 2026-12-21, 1 week) | Goal: stack confirmed, contract final, empty game runs | 4 h/day, 5 days assumed
| Story | Title | Status | Points | Notes |
|---|---|---|---|---|
| US-001 | Confirm stack, empty game runs | In Review | 2 | PO to run and commit |
| US-002 | Finalize mission contract | Ready | 3 | after US-001 |

## 3. Forecast
Unknown until 2-3 sprints give a real velocity.

## 4. Decisions log (latest 10; older in ADRs)
| Date | Decision | Why | Link |
|---|---|---|---|
| 2026-12-21 | Phaser 4 instead of 3 | no code to migrate | ADR-0001 |
| 2026-12-21 | Each mission has its own view; base is top-down 2D | variety | GDD 3.1 |
| 2026-12-21 | Clues hint only; player deduces | investigation | GDD 3.12 |
| 2026-12-21 | Replay pays 50% once per mission | no farming | GDD 3.9 |
| 2026-12-21 | Browser save now, online later | simplicity | GDD 11.2 |

## 5. Contracts and conventions
Mission contract: missions/CONTRACT.md (draft). All saving goes through one module.
### Code map
src/main.ts game entry; src/core/ shared systems; tests/; missions/ one folder per mission.

## 6. Open questions, blockers, risks
| # | Item | Owner | Needed by | Affects |
|---|---|---|---|---|
| 1 | Review GDD items marked (Proposed) | PO | SPR-01 | core rules |
| 2 | Own view per mission raises cost | PO | mission 002 | schedule |
| 3 | Mission 001 idea | PO | US-010 | mission |

## 7. Next up
1. Check US-001 locally, then US-002

## 8. Not verified (needs human)
US-001: run `npm ci && npm run dev` on your machine, see a dark blank canvas, commit to main. Checked only in headless Chromium.

## 9. Log (append-only, newest first: add new entries at the top)
- 2026-12-21 | US-001 build | Scaffold on Phaser 4; typecheck, test, build, headless load passed
- 2026-12-21 | planning | Created project skeleton and backlog; no code yet
