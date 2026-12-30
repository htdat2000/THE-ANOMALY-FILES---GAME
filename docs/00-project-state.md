# anomaly-files: Project State

**Revision:** 23 | **Updated:** 2026-12-30 | **By chat:** US-011 build | **Status:** Sprint 1
> Single source of truth. Read first, update last, keep to about one page. No secrets or end-user personal data: say where they live and their variable names.

## 1. Product and stack
Single-player browser supernatural mystery. MVP: base + full mission loop + mission 001.
Stack (ADR-0001): TypeScript, Vite, Phaser 4, Vitest, browser save. GDD: docs/05-gdd.md (v0.6).

## 2. Current sprint
SPR-01 (2026-12-28 to 2027-01-03, approved) | Goal: mission 001 can be passed and failed, clues and record kept | 4 h/day, 4 days assumed
| Story | Title | Status | Points | Notes |
|---|---|---|---|---|
| US-009 | Clue journal, anomaly database | Done | 3 | |
| US-010 | Design mission 001 | Done | 3 | design approved; Done once committed |
| US-011 | Build mission 001 | In Review | 5 | 3 edits to existing files; browser not run |
| US-012 | Playtest and tune | In Sprint | 3 | stretch |
| US-013 | New game | Done | 1 | added by PO |
| US-014 | Journal during a mission | Done | 1 | added by PO |

## 3. Forecast
SPR-00 velocity 31 (one sprint, not reliable yet). 8 points left in listed stories; uncovered ideas are unestimated.

## 4. Decisions log (latest 10; older in ADRs)
| Date | Decision | Why | Link |
|---|---|---|---|
| 2026-12-28 | Start SP 40; mission 001 pays 30 + 10 + 10 | keep SP scarce | GDD 7.1 |
| 2026-12-22 | Passed tab; unlimited paid replays; owned items buy-back; menus do not pause | PO | GDD 3.9 |
| 2026-12-22 | Mission contract v1; updates keep progress unless mission core changes | resume-safe, independent missions | ADR-0002 |
| 2026-12-21 | Phaser 4 instead of 3 | no code to migrate | ADR-0001 |
| 2026-12-21 | Each mission has its own view; base is top-down 2D | variety | GDD 3.1 |
| 2026-12-21 | Clues hint only; player deduces | investigation | GDD 3.12 |
| 2026-12-21 | Browser save now, online later | simplicity | GDD 11.2 |

## 5. Contracts and conventions
Mission contract: v1 in missions/CONTRACT.md + src/core/mission.ts (accepted). All saving goes through src/core/save.ts (save version 3, reads and migrates 1 and 2; key `anomaly-files.save`). Bump and migrate when US-009 adds fields.
### Code map
src/main.ts game entry; src/core/ shared systems (base.ts: map, movement; assignment.ts: draw, terminal, gate; inventory.ts: items, SP, weight, shop, penalties; supply.ts: shop and storage spots; run.ts: mission visit, results, suspend, autosave, reject; save.ts: load, write, validate); src/scenes/ Phaser views; tests/; missions/ one folder per mission.

## 6. Open questions, blockers, risks
| # | Item | Owner | Needed by | Affects |
|---|---|---|---|---|
| 1 | Review GDD items marked (Proposed) | PO | SPR-01 | core rules |
| 2 | Own view per mission raises cost | PO | mission 002 | schedule |
| 4 | SP balance: PO wants SP scarce, so the player cannot buy almost everything early. Check every reward and price change against the total shop cost and replay income (GDD 3.9, 7.1) | PO + Claude | US-011, then every sprint | balance |

## 7. Next up
1. US-011: PO applies edits, runs tests, plays it
2. US-012 (playtest and tune)

## 8. Not verified (needs human)
US-011: full-repo typecheck, tests, build and browser play. New files checked only against stand-in core files.

## 9. Log (append-only, newest first: add new entries at the top)
- 2026-12-30 | US-011 build | Mission 001 written; 5 m001 tests and typecheck passed in scratch copy; In Review
- 2026-12-30 | US-009, 013, 014 close | PO: done; docs sorted by story ID
- 2026-12-29 | US-009 build | Journal, database, save v3; not run; In Review
- 2026-12-28 | SPR-01 approval | PO approved plan, mission 001 design, SP values
- 2026-12-28 | SPR-00 review, SPR-01 plan | 31 pts accepted; plan proposed; code not re-run
- 2026-12-27 | US-008 close | PO: done; Done once committed
- 2026-12-27 | US-008 changes | PO: works; added owned-only storage and item details panel; In Review
- 2026-12-26 | US-008 build | Inventory, shop, SP, save v2; typecheck, 10 tests, build in a partial scratch copy; browser not run; In Review
- (older entries: see docs/log-archive.md)
