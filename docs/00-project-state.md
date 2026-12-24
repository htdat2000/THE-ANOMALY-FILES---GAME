# anomaly-files: Project State

**Revision:** 12 | **Updated:** 2026-12-24 | **By chat:** US-006 build | **Status:** Sprint 0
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
| US-005 | Enter dummy mission, complete or die | Done | 5 | pulled in early; PO tried it |
| US-006 | Exit, resume, reject | In Review | 5 | pulled in early; PO to try |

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
src/main.ts game entry; src/core/ shared systems (base.ts: map, movement; assignment.ts: draw, terminal, gate; run.ts: mission visit, results, suspend, reject); src/scenes/ Phaser views; tests/; missions/ one folder per mission.

## 6. Open questions, blockers, risks
| # | Item | Owner | Needed by | Affects |
|---|---|---|---|---|
| 1 | Review GDD items marked (Proposed) | PO | SPR-01 | core rules |
| 2 | Own view per mission raises cost | PO | mission 002 | schedule |
| 3 | Mission 001 idea | PO | US-010 | mission |

## 7. Next up
1. US-006: PO tries it, commit, close
2. US-007 (save system)

## 8. Not verified (needs human)
- US-006: PO playtest in the browser; full `npm test` in the repo; commit.

## 9. Log (append-only, newest first: add new entries at the top)
- 2026-12-24 | US-006 build | Exit, resume, reject; typecheck, 16 tests (run, assignment), build, headless playthrough in scratch copy; In Review
- 2026-12-23 | US-005 close | PO: it works; Done once committed
- 2026-12-23 | US-005 build | Gate, run.ts, m000 view; typecheck, 4 new tests, build, headless playthrough in scratch copy; In Review
- 2026-12-23 | US-004 close | PO: panel works on E; Done once committed
- 2026-12-23 | US-004 build | Terminal and draw; typecheck, 4 new tests, build, headless panel check in scratch copy; In Review
- 2026-12-23 | US-003 close | PO ran it: works without errors; Done once committed
- (older entries: see docs/log-archive.md)
