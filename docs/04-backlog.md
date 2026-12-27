# anomaly-files: Product Backlog

**Revision:** 14 | **Updated:** 2026-12-26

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
**Priority:** Must | **Points:** 5 | **Status:** In Review | **Sprint:** SPR-00 | **Depends on:** US-007
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then buying, carrying and losing items on death follow the GDD.

### US-009 (EP-03) Clue journal and anomaly database
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 3 | **Status:** Backlog | **Sprint:** - | **Depends on:** US-008
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then clues persist after death and passing unlocks the record.

### US-010 (EP-04) Design mission 001 on paper
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 3 | **Status:** Backlog | **Sprint:** - | **Depends on:** US-009
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then rules, clues and failure criteria are written and reviewed.

### US-011 (EP-04) Build mission 001
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 5 | **Status:** Backlog | **Sprint:** - | **Depends on:** US-010
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then it can be passed and failed using only the contract.

### US-012 (EP-04) Playtest and tune
As a player or developer, I want this so that the core game works.
**Priority:** Must | **Points:** 3 | **Status:** Backlog | **Sprint:** - | **Depends on:** US-011
**Acceptance criteria**
- Given the previous stories are done, when this is finished, then another player has tried it and findings are logged.

## Ideas (unsorted)
- Passed missions tab and replay (GDD 3.9): no story covers it yet.
- Quit during a no-exit mission counts as death (GDD 3.7): needs an in-mission menu, no story covers it yet.

- Lend a required item the player cannot afford (GDD 3.13): no story covers it yet.

## Bugs and tech debt
