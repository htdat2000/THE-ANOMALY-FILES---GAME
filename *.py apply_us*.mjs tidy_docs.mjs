[1mdiff --git a/docs/00-project-state.md b/docs/00-project-state.md[m
[1mindex d8b01da..c8b4790 100644[m
[1m--- a/docs/00-project-state.md[m
[1m+++ b/docs/00-project-state.md[m
[36m@@ -1,6 +1,6 @@[m
 # anomaly-files: Project State[m
 [m
[31m-**Revision:** 21 | **Updated:** 2026-12-29 | **By chat:** US-009 build | **Status:** Sprint 1[m
[32m+[m[32m**Revision:** 22 | **Updated:** 2026-12-30 | **By chat:** US-009, 013, 014 close | **Status:** Sprint 1[m
 > Single source of truth. Read first, update last, keep to about one page. No secrets or end-user personal data: say where they live and their variable names.[m
 [m
 ## 1. Product and stack[m
[36m@@ -11,15 +11,15 @@[m [mStack (ADR-0001): TypeScript, Vite, Phaser 4, Vitest, browser save. GDD: docs/05[m
 SPR-01 (2026-12-28 to 2027-01-03, approved) | Goal: mission 001 can be passed and failed, clues and record kept | 4 h/day, 4 days assumed[m
 | Story | Title | Status | Points | Notes |[m
 |---|---|---|---|---|[m
[31m-| US-009 | Clue journal, anomaly database | In Review | 3 | not run yet |[m
[31m-| US-013 | New game | In Review | 1 | added by PO |[m
[31m-| US-014 | Journal during a mission | In Review | 1 | added by PO |[m
[32m+[m[32m| US-009 | Clue journal, anomaly database | Done | 3 | |[m
 | US-010 | Design mission 001 | Done | 3 | design approved; Done once committed |[m
 | US-011 | Build mission 001 | In Sprint | 5 | set start SP 40 |[m
 | US-012 | Playtest and tune | In Sprint | 3 | stretch |[m
[32m+[m[32m| US-013 | New game | Done | 1 | added by PO |[m
[32m+[m[32m| US-014 | Journal during a mission | Done | 1 | added by PO |[m
 [m
 ## 3. Forecast[m
[31m-SPR-00 velocity 31 (one sprint, not reliable yet). 11 points left in listed stories; uncovered ideas are unestimated.[m
[32m+[m[32mSPR-00 velocity 31 (one sprint, not reliable yet). 8 points left in listed stories; uncovered ideas are unestimated.[m
 [m
 ## 4. Decisions log (latest 10; older in ADRs)[m
 | Date | Decision | Why | Link |[m
[36m@@ -45,13 +45,14 @@[m [msrc/main.ts game entry; src/core/ shared systems (base.ts: map, movement; assign[m
 | 4 | SP balance: PO wants SP scarce, so the player cannot buy almost everything early. Check every reward and price change against the total shop cost and replay income (GDD 3.9, 7.1) | PO + Claude | US-011, then every sprint | balance |[m
 [m
 ## 7. Next up[m
[31m-1. US-009 (clue journal, anomaly database)[m
[31m-2. US-011 (build mission 001, design in missions/m001/DESIGN.md)[m
[32m+[m[32m1. US-011 (build mission 001, design in missions/m001/DESIGN.md)[m
[32m+[m[32m2. US-012 (playtest and tune)[m
 [m
 ## 8. Not verified (needs human)[m
[31m-US-009: typecheck, tests, build, browser play.[m
[32m+[m[32mNothing pending.[m
 [m
 ## 9. Log (append-only, newest first: add new entries at the top)[m
[32m+[m[32m- 2026-12-30 | US-009, 013, 014 close | PO: done; docs sorted by story ID[m
 - 2026-12-29 | US-009 build | Journal, database, save v3; not run; In Review[m
 - 2026-12-28 | SPR-01 approval | PO approved plan, mission 001 design, SP values[m
 - 2026-12-28 | SPR-00 review, SPR-01 plan | 31 pts accepted; plan proposed; code not re-run[m
[1mdiff --git a/docs/04-backlog.md b/docs/04-backlog.md[m
[1mindex d97c63d..d067192 100644[m
[1m--- a/docs/04-backlog.md[m
[1m+++ b/docs/04-backlog.md[m
[36m@@ -71,7 +71,7 @@[m [mAs a player or developer, I want this so that the core game works.[m
 [m
 ### US-009 (EP-03) Clue journal and anomaly database[m
 As a player or developer, I want this so that the core game works.[m
[31m-**Priority:** Must | **Points:** 3 | **Status:** In Sprint | **Sprint:** SPR-01 | **Depends on:** US-008[m
[32m+[m[32m**Priority:** Must | **Points:** 3 | **Status:** Done | **Sprint:** SPR-01 | **Depends on:** US-008[m
 **Acceptance criteria**[m
 - Given a clue found in a mission, when the player dies, fails, rejects or reloads, then its text is still in the journal.[m
 - Given a mission is entered, then the database shows the anomaly as Encountered with limited information; when passed, then the full record unlocks.[m
[36m@@ -79,7 +79,7 @@[m [mAs a player or developer, I want this so that the core game works.[m
 [m
 ### US-010 (EP-04) Design mission 001 on paper[m
 As a player or developer, I want this so that the core game works.[m
[31m-**Priority:** Must | **Points:** 3 | **Status:** Done | **Sprint:** SPR-01 | **Depends on:** US-009[m
[32m+[m[32m**Priority:** Must | **Points:** 3 | **Status:** Done | **Sprint:** SPR-01 | **Depends on:** US-002[m
 **Acceptance criteria**[m
 - Given the design file, then every deadly rule has a warning sign and a reachable clue, and the PO approves it.[m
 [m
[36m@@ -98,12 +98,12 @@[m [mAs a player or developer, I want this so that the core game works.[m
 - Given another person has played it, then findings, including SP balance, are logged as backlog items.[m
 [m
 ### US-013 (EP-03) New game[m
[31m-**Priority:** Should | **Points:** 1 | **Status:** In Review | **Sprint:** SPR-01 | **Depends on:** US-007[m
[32m+[m[32m**Priority:** Should | **Points:** 1 | **Status:** Done | **Sprint:** SPR-01 | **Depends on:** US-007[m
 **Acceptance criteria**[m
 - Given any progress, when the player confirms New game at the desk, then SP, items, board, journal and database start over. Cancel changes nothing.[m
 [m
 ### US-014 (EP-03) Journal during a mission[m
[31m-**Priority:** Must | **Points:** 1 | **Status:** In Review | **Sprint:** SPR-01 | **Depends on:** US-009[m
[32m+[m[32m**Priority:** Must | **Points:** 1 | **Status:** Done | **Sprint:** SPR-01 | **Depends on:** US-009[m
 **Acceptance criteria**[m
 - Given a mission is running, when J is pressed, then the journal opens with the newest clue selected; the mission keeps running but takes no input until it is closed.[m
 [m
[1mdiff --git a/docs/sprints/sprint-01.md b/docs/sprints/sprint-01.md[m
[1mindex 5bb1f8c..938e87d 100644[m
[1m--- a/docs/sprints/sprint-01.md[m
[1m+++ b/docs/sprints/sprint-01.md[m
[36m@@ -8,14 +8,14 @@[m
 ## Sprint backlog[m
 | Story | Title | Points | Status | Stretch? | Depends on |[m
 |---|---|---|---|---|---|[m
[31m-| US-009 | Clue journal, anomaly database | 3 | In Review | No | US-008 |[m
[31m-| US-010 | Design mission 001 on paper | 3 | Done | No | US-009 |[m
[32m+[m[32m| US-009 | Clue journal, anomaly database | 3 | Done | No | US-008 |[m
[32m+[m[32m| US-010 | Design mission 001 on paper | 3 | Done | No | US-002 |[m
 | US-011 | Build mission 001 | 5 | In Sprint | No | US-010 |[m
 | US-012 | Playtest and tune | 3 | In Sprint | Yes | US-011, another player |[m
 [m
[31m-| US-013 | New game (added 2026-12-29, PO request) | 1 | In Review | No | US-007 |[m
[32m+[m[32m| US-013 | New game (added 2026-12-29, PO request) | 1 | Done | No | US-007 |[m
 [m
[31m-| US-014 | Journal during a mission (added 2026-12-29, PO approved) | 1 | In Review | No | US-009 |[m
[32m+[m[32m| US-014 | Journal during a mission (added 2026-12-29, PO approved) | 1 | Done | No | US-009 |[m
 [m
 ## Acceptance criteria (full text in the backlog)[m
 - US-009: a clue found in a mission shows its text in the journal and survives death, failure, reject and reload; entering marks the anomaly Encountered with limited info; passing unlocks the full record; old saves still load (save version 3).[m
[36m@@ -33,5 +33,6 @@[m
 ## Progress log (newest first)[m
 | Date | Chat | Update | Blockers |[m
 |---|---|---|---|[m
[32m+[m[32m| 2026-12-30 | close | US-009, 013, 014 Done | none |[m
 | 2026-12-28 | US-010 | Plan, design and SP values approved | none |[m
 | 2026-12-28 | SPR-01 planning | Plan proposed | PO confirmation, mission idea |[m
