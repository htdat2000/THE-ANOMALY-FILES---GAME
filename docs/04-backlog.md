# anomaly-files: Product Backlog

**Revision:** 16 | **Updated:** 2026-12-28

## Definition of Ready
Value + acceptance criteria; dependencies unblocked; designs/contracts available; 5 points or less; open questions answered (or a spike first).

## Definition of Done
- Acceptance criteria met and demonstrable; tests for core logic passing; types clean
- Committed to `main` after you tried it; docs, CHANGELOG, ADRs updated
- Played in the browser; no known Blocker defects
- State and sprint files updated
- Anything Claude cannot perform (deploy, real-service CI, devices) is listed as *Not verified (needs human)* and the story stays `In Review` until a human confirms.

## Epics
| ID | Epic | Release | Priority |
|---|---|---|---|
| EP-01 | Foundation | MVP | Must |
| EP-02 | Base and mission flow | MVP | Must |
| EP-03 | Systems | MVP | Must |
| EP-04 | Mission 001 and playtest | MVP | Must |

## Ordered backlog
### US-001 (EP-01) Confirm stack, empty game runs
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 2 | **Status:** Done | **Sprint:** SPR-00 | **Depends on:** -
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then the project starts and a blank scene shows in the browser.

### US-002 (EP-01) Finalize mission contract
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 3 | **Status:** Done | **Sprint:** SPR-00 | **Depends on:** US-001
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then a written contract covers enter, all four results and save/load.

### US-003 (EP-02) Walk around the base
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 3 | **Status:** Done | **Sprint:** SPR-00 | **Depends on:** US-002
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then the player moves with WASD and cannot cross walls.

### US-004 (EP-02) Interact and assignment terminal
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 3 | **Status:** Done | **Sprint:** SPR-00 | **Depends on:** US-003
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then pressing E at the terminal shows the drawn mission.

### US-005 (EP-02) Enter a dummy mission, complete or die
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 5 | **Status:** Done | **Sprint:** SPR-00 | **Depends on:** US-004
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then each result returns to base and updates the board.

### US-006 (EP-02) Exit, resume and reject
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 5 | **Status:** Done | **Sprint:** SPR-00 | **Depends on:** US-005
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then a resumed mission is unchanged and rejecting clears it.

### US-007 (EP-03) Save system with export and import
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 5 | **Status:** Done | **Sprint:** SPR-00 | **Depends on:** US-006
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then progress survives a reload and can be restored from a file.

### US-008 (EP-03) Inventory, weight and shop
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 5 | **Status:** Done | **Sprint:** SPR-00 | **Depends on:** US-007
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then buying, carrying and losing items on death follow the GDD.

### US-009 (EP-03) Clue journal and anomaly database
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 3 | **Status:** In Sprint | **Sprint:** SPR-01 | **Depends on:** US-008
**Acceptance criteria**
- Given a clue found in a mission, when the player dies, fails, rejects or reloads, then its text is still in the journal.
- Given a mission is entered, then the database shows the anomaly as Encountered with limited information; when passed, then the full record unlocks.
- Given a save from before this story, when loaded, then it still works (save version 3).

### US-010 (EP-04) Design mission 001 on paper
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 3 | **Status:** Done | **Sprint:** SPR-01 | **Depends on:** US-009
**Acceptance criteria**
- Given the design file, then every deadly rule has a warning sign and a reachable clue, and the PO approves it.

### US-011 (EP-04) Build mission 001
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 5 | **Status:** In Sprint | **Sprint:** SPR-01 | **Depends on:** US-010
**Acceptance criteria**
- Given missions/m001/DESIGN.md, when built, then it can be passed and failed using only the contract.
- Exit, resume, reject and death behave as designed; m000 is removed from the pool.
- A new game starts with 40 SP and mission 001 pays as designed.

### US-012 (EP-04) Playtest and tune
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 3 | **Status:** In Sprint | **Sprint:** SPR-01 | **Depends on:** US-011
**Acceptance criteria**
- Given another person has played it, then findings, including SP balance, are logged as backlog items.

### US-013 (EP-03) New game
**Priority:** Should | **Points:** 1 | **Status:** In Review | **Sprint:** SPR-01 | **Depends on:** US-007
**Acceptance criteria**
- Given any progress, when the player confirms New game at the desk, then SP, items, board, journal and database start over. Cancel changes nothing.

### US-014 (EP-03) Journal during a mission
**Priority:** Must | **Points:** 1 | **Status:** In Review | **Sprint:** SPR-01 | **Depends on:** US-009
**Acceptance criteria**
- Given a mission is running, when J is pressed, then the journal opens with the newest clue selected; the mission keeps running but takes no input until it is closed.

## Ideas (unsorted)
- Passed missions tab and replay (GDD 3.9): no story covers it yet.
- Quit during a no-exit mission counts as death (GDD 3.7): needs an in-mission menu, no story covers it yet.

- Lend a required item the player cannot afford (GDD 3.13): no story covers it yet.

## Bugs and tech debt
- No in-mission "use on object" control: core never calls `useItem` (GDD 3.13). Not needed by mission 001.
