# anomaly-files: Project State

**Revision:** 10 | **Updated:** 2026-12-23 | **By chat:** US-005 build | **Status:** Sprint 0
> Single source of truth. Read first, update last, keep to about one page. No secrets or end-user personal data: say where they live and their variable names.

## 1. Product and stack
Single-player browser supernatural mystery. MVP: base + full mission loop + mission 001.
Stack (ADR-0001): TypeScript, Vite, Phaser 4, Vitest, browser save. GDD: docs/05-gdd.md (v0.6).

## 2. Current sprint
SPR-00 (from 2026-12-21, 1 week) | Goal: stack confirmed, contract final, empty game runs | 4 h/day, 5 days assumed
| Story | Title | Status | Points | Notes |
|---|---|---|---|---|
| US-001 | Confirm stack, empty game runs | Done | 2 | PO ran it in Codespaces |
| US-002 | Finalize mission contract | Done | 3 | accepted by PO |
| US-003 | Walk around the base | Done | 3 | pulled in early; PO tried it |
| US-004 | Interact, assignment terminal | Done | 3 | pulled in early; PO tried it |
| US-005 | Enter dummy mission, complete or die | In Review | 5 | pulled in early; PO to try it |

## 3. Forecast
Unknown until 2-3 sprints give a real velocity.

## 4. Decisions log (latest 10; older in ADRs)
| Date | Decision | Why | Link |
|---|---|---|---|
| 2026-12-22 | Passed tab; unlimited paid replays; owned items buy-back; menus do not pause | PO | GDD 3.9 |
| 2026-12-22 | Mission contract v1; updates keep progress unless mission core changes | resume-safe, independent missions | ADR-0002 |
| 2026-12-21 | Phaser 4 instead of 3 | no code to migrate | ADR-0001 |
| 2026-12-21 | Each mission has its own view; base is top-down 2D | variety | GDD 3.1 |
| 2026-12-21 | Clues hint only; player deduces | investigation | GDD 3.12 |
| 2026-12-21 | Browser save now, online later | simplicity | GDD 11.2 |

## 5. Contracts and conventions
Mission contract: v1 in missions/CONTRACT.md + src/core/mission.ts (accepted). All saving goes through one module.
### Code map
src/main.ts game entry; src/core/ shared systems (base.ts: map, movement; assignment.ts: draw, terminal, gate; run.ts: mission visit, results); src/scenes/ Phaser views; tests/; missions/ one folder per mission.

## 6. Open questions, blockers, risks
| # | Item | Owner | Needed by | Affects |
|---|---|---|---|---|
| 1 | Review GDD items marked (Proposed) | PO | SPR-01 | core rules |
| 2 | Own view per mission raises cost | PO | mission 002 | schedule |
| 3 | Mission 001 idea | PO | US-010 | mission |

## 7. Next up
1. PO tries and commits US-005, then US-006 (exit, resume, reject)

## 8. Not verified (needs human)
US-005 in Codespaces: `npm test`, then play all three results (1, 2, 3).

## 9. Log (append-only, newest first: add new entries at the top)
- 2026-12-23 | US-005 build | Gate, run.ts, m000 view; typecheck, 4 new tests, build, headless playthrough in scratch copy; In Review
- 2026-12-23 | US-004 close | PO: panel works on E; Done once committed
- 2026-12-23 | US-004 build | Terminal and draw; typecheck, 4 new tests, build, headless panel check in scratch copy; In Review
- 2026-12-23 | US-003 close | PO ran it: works without errors; Done once committed
- 2026-12-23 | US-003 build | Base map and collision; typecheck, 4 new tests, build, headless run passed; In Review
- 2026-12-22 | US-002 close | PO confirmed Done; SPR-00 stories complete (5 points)
- 2026-12-22 | US-002 review | PO set replay and menu rules; GDD v0.6, contract updated
- 2026-12-22 | US-002 build | Contract, types, fixture test, ADR-0002; tsconfig now checks missions/; passed in a scratch copy
- 2026-12-21 | US-001 close | PO ran it in Codespaces: blank scene shows; story Done once committed
- 2026-12-21 | US-001 build | Scaffold on Phaser 4; typecheck, test, build, headless load passed
- 2026-12-21 | planning | Created project skeleton and backlog; no code yet
