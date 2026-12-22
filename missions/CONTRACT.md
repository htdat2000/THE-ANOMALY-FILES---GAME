# Mission contract v1

Types: `src/core/mission.ts` (the source of truth for shapes). This file says who does what, and when.
Items marked **(Proposed)** need PO confirmation.

## Ownership
| Core | Mission |
|---|---|
| Input, menus, inventory, clue journal, database, saving, SP, item loss, history, next draw | Definition, view, map, anomaly, rules, objectives, failure criteria, its own state |

A mission never writes to the save or changes SP or storage. Core never reads inside `state`.

## Enter
1. Core checks assignment and required items.
2. If there is a snapshot, core calls `canLoad`.
   - Update leaves the mission's core (rules, objectives, puzzles) intact: the mission returns true and `create` keeps what the player achieved, converting old state if needed.
   - Update changes the core: it returns false. The map restarts fresh, clues are kept, there is no penalty and the player is told.
3. Core calls `create(surface, context, host)`, then `start()`.
4. Core records the anomaly as Encountered, marks the mission Entered and saves.

## During a visit
- `addClue`, `completeObjective`, `collectTakeHome`, `consumeItem` take effect immediately, so they survive a closed tab. Repeating a clue, objective or take-home call does nothing.
- Core saves progress and `saveState()` together, after each of those calls and on `requestAutosave()`. Call it after every other significant change.
- `saveState()` must work at any moment after `create`, return plain JSON and hold everything needed to restore the map, anomaly, triggered rules and elapsed time.
- Menus do not pause: the mission keeps running and danger stays active while one is open.

## Results
The mission calls `finish` once. Core then applies the result, saves, calls `destroy()` and returns to base.

| Result | Core does | Saved map | Next draw |
|---|---|---|---|
| completed | Pays reward; moves new take-home items to Storage; a first pass also unlocks the record and moves the mission to Passed | Deleted | Normal run |
| failed | Applies `failureSp` and `failureItemIds` (carried only), returns to pool (normal run) | Deleted | Normal run |
| dead | All carried items lost, applies `deathSp` (SP not below 0), records death, returns to pool (normal run) | Deleted | Normal run |
| exited | Keeps carried items, marks Suspended | Kept | No |

- Take-home items collected during a run are discarded on failed or dead.
- `completed` is accepted only when all required objectives are done.
- `exited` only from an exit point, never when `exitAllowed` is false. The mission blocks exits during a chase **(Proposed)**.
- Quitting a no-exit mission: core applies `dead`.
- Closing or refreshing the tab is not a result: the next load resumes from the last autosave **(Proposed)**.

## While suspended
- The map is frozen. A mission that can fail while the player is away implements `failureWhileAway`; a reason means `failed`.
- Reject (if `rejectable`) is done by core without running the mission: snapshot deleted, clues kept.

## Passed missions and replay
- A passed mission leaves the unplayed tab for the Passed tab of the mission board and can be replayed any number of times.
- Same rules, features, penalties, exit, reject and death as a normal run.
- Every replay pass pays 50% of the SP paid on the first pass.
- A suspended replay uses the one suspended slot. While any mission is suspended, no other mission can be entered.
- Ending a replay never changes the pool, database progress or the assigned normal mission.

## Take-home items
- An item is owned once a completed run moves it to Storage. Collected but lost before passing does not count.
- Core passes `ownedItemIds`; the mission does not place those items again, and core ignores `collectTakeHome` for them. Items not yet owned still appear.
- A lost owned item can be bought back in the shop.
- A mission that needs such an item must be passable when the player brings it in.

## Adding a mission
Copy `_template/DESIGN.md` to `mXXX/`, export a `MissionModule`, add a line to `REGISTRY.md`. Changing a shape in `mission.ts` in a breaking way needs a new contract version and an ADR.
