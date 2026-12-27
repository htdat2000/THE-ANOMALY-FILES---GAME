# anomaly-files: Project State

**Revision:** 17 | **Updated:** 2026-12-26 | **By chat:** US-008 build | **Status:** Sprint 0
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
| US-006 | Exit, resume, reject | Done | 5 | pulled in early; PO tried it |
| US-007 | Save system, export/import | Done | 5 | pulled in early; PO tried it |
| US-008 | Inventory, weight, shop | In Review | 5 | pulled in early; values (Proposed) |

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
Mission contract: v1 in missions/CONTRACT.md + src/core/mission.ts (accepted). All saving goes through src/core/save.ts (save version 2, reads and migrates 1; key `anomaly-files.save`). Bump and migrate when US-009 adds fields.
### Code map
src/main.ts game entry; src/core/ shared systems (base.ts: map, movement; assignment.ts: draw, terminal, gate; inventory.ts: items, SP, weight, shop, penalties; supply.ts: shop and storage spots; run.ts: mission visit, results, suspend, autosave, reject; save.ts: load, write, validate); src/scenes/ Phaser views; tests/; missions/ one folder per mission.

## 6. Open questions, blockers, risks
| # | Item | Owner | Needed by | Affects |
|---|---|---|---|---|
| 1 | Review GDD items marked (Proposed) | PO | SPR-01 | core rules |
| 2 | Own view per mission raises cost | PO | mission 002 | schedule |
| 4 | Confirm proposed economy values (GDD 7.1) | PO | US-008 close | balance |
| 3 | Mission 001 idea | PO | US-010 | mission |

## 7. Next up
1. PO tries US-008, then US-009 (clue journal, database)

## 8. Not verified (needs human)
US-008: browser play; full existing test suite and typecheck in the real repo.

## 9. Log (append-only, newest first: add new entries at the top)
- 2026-12-27 | US-008 changes | PO: works; added owned-only storage and item details panel; In Review
- 2026-12-26 | US-008 build | Inventory, shop, SP, save v2; typecheck, 10 tests, build in a partial scratch copy; browser not run; In Review
- 2026-12-25 | US-007 close | PO: save works; Done once committed
- 2026-12-25 | US-007 build | Save/export/import, mid-mission autosave; typecheck, 18 tests (run, save), build passed; browser not run; In Review
- 2026-12-24 | US-006 close | PO: it works; Done once committed
- 2026-12-24 | US-006 build | Exit, resume, reject; typecheck, 16 tests (run, assignment), build, headless playthrough in scratch copy; In Review
- 2026-12-23 | US-005 close | PO: it works; Done once committed
- (older entries: see docs/log-archive.md)
