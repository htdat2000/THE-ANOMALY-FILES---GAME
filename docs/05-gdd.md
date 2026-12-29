# The Anomaly Files – Game Design Document v0.6
Previous title: Infinite Flow · Single-player supernatural survival mystery · Web browser · Status: Core Design
Items marked **(Proposed)** still need confirmation.

## Changes from v0.5
- Passed missions move to their own board tab; replays are unlimited and each pass pays half the first payout.
- An owned take-home item never appears in its map again and can be bought back if lost.
- Menus do not pause a mission.

## Changes from v0.4
- Fixed difficulty per mission; the board draws missions, not tiers.
- Each mission defines exit, rejection and failure criteria. Exited missions are Suspended with the map unchanged.
- Missions are independent modules, each with its own perspective.
- Investigation, items, replay rewards and saving are defined.

## 1. Game Overview
### 1.1 Concept
Inspired by Chinese Infinite Flow fiction and SCP-style containment. The player is an official A.R.C. (Anomaly Research and Containment) employee. Each mission is a separate environment with one primary anomaly and fixed supernatural rules. No conventional combat: observe, gather information, discover and follow rules, avoid triggering attacks, complete objectives and survive.
### 1.2 Pillars
Survival (a successful attack kills instantly), Investigation, Rule discovery, Decision making, Progression (SP, items, information), Mystery (A.R.C., the anomalies, the protective entity).
### 1.3 Core Principles
- No direct combat. Exactly 1 HP.
- One primary anomaly per mission; its rules never change randomly.
- Failure does not erase overall progression.
- A mysterious entity lets the player resurrect infinitely.
- Long-term progression: SP, items, Anomaly Database, story discoveries.

## 2. Core Gameplay Loop
1. Appear at the A.R.C. Facility.
2. Check the mission at the Assignment Terminal; reject if allowed and wanted.
3. Review known information in the database.
4. Buy and prepare equipment.
5. Enter through the Mission Transition Chamber.
6. Investigate, deduce rules, complete objectives.
7. A visit ends: completed (rewards), failed (mission penalties), dead (death penalty, resurrection) or exited (suspended).
8. Return to base and update progress.
9. When the mission is completed, failed or rejected, draw the next.

## 3. Mission System
### 3.1 Structure
Each mission is a unique independent area with its own environment, objectives, anomaly, rules and failure criteria. Each can use its own perspective; the base is top-down 2D.
### 3.2 Difficulty
Fixed per mission: Easy, Normal or Hard. No difficulty roll. Separate from the anomaly's Threat Level.
### 3.3 Assignment
One normal mission at a time, showing name, code, difficulty, description, anomaly (if revealed), required equipment and whether it can be rejected, with a no-exit warning **(Proposed)**. Assigned when displayed; Entered only on transition into the map.
### 3.4 Lifecycle
| State | Meaning |
|---|---|
| Available | In the pool |
| Assigned | On the board, not entered |
| Entered | Player inside |
| Suspended | Exited; stays on the board |
| Completed | Success; leaves the Normal Pool |
| Failed | Failure; returns to the pool |

### 3.5 Pool Rules
- Each eligible mission has equal draw chance **(Proposed)**.
- A new mission is drawn only after the current one is completed, failed or rejected.
- Completed missions are permanently removed; no duplicates replace them.
- Failed and unentered missions stay eligible; failed ones differ only in the information gathered.
- When nothing is eligible, the terminal says all missions are completed.
- New missions can join without resetting progression.

### 3.6 Rejecting
- Set per mission.
- A rejectable mission can be rejected before entry or while suspended. The saved map is deleted and clues are kept.
- It returns to the pool and is not redrawn immediately unless it is the only one **(Proposed)**.

### 3.7 Exiting and Suspension
- Set per mission. In a no-exit mission, quitting counts as death.
- Otherwise the player may return to base; the mission stays on the board until completed, failed, rejected (if allowed) or the player dies.
- Exit only at exit points; a mission may block it during a chase **(Proposed)**.
- Carried items and information are kept **(Proposed)**.
- The map is unchanged: items, doors, puzzles, triggered rules, anomaly state, elapsed time.
- Frozen while away unless mission logic says otherwise **(Proposed)**.
- Return at the entrance with any loadout **(Proposed)**.
- On completion or failure the saved map is deleted.

### 3.8 Closing the Browser (Proposed)
A browser game cannot reliably tell a deliberate close from a crash, so closing or refreshing resumes at the last autosave with danger still active. Choosing Quit in a no-exit mission is death.

### 3.9 Replay
- Completed missions only, listed in the Passed tab of the mission board, separate from unplayed missions.
- Same rules, features and penalties as a normal run, including exit, reject and death.
- Passing pays 50% of the SP paid on the first pass, on every replay pass, with no limit.
- Take-home items already owned do not appear; ones not yet owned can still be found.
- Does not change pool eligibility or reset database progress.
- While any mission (normal or replay) is suspended, no other can be entered.

### 3.10 Types
Investigation, Data Collection, Containment, Rescue, Survival / Escape, Special Operation. A mission may have several objectives; capture is not always required.

### 3.11 Mission Definition
| Group | Contents |
|---|---|
| Identification | Mission ID, name, code, version, Anomaly ID |
| Information | Description, difficulty, type, duration, briefing, required equipment |
| Flags | Exit Allowed, Rejectable |
| Map | ID, name, size, layout, spawn, exits, interactables, key locations, environment, lighting, sound |
| Anomaly | ID, spawn, initial state, activity conditions, behavior, rule IDs |
| Objectives | ID, name, description, type, required/optional, condition, progress, reward |
| Mission Rules | ID, description, trigger, effect, consequence; do not replace Supernatural Rules |
| Success | Required and optional objectives, extraction, special conditions |
| Failure | Death and mission-specific criteria; time limits not required |
| Rewards | Base SP, difficulty, optional, investigation and discovery bonuses, replay multiplier, death penalty, item loss |

Per-player mission state lives in Player Data.

### 3.12 Investigation
- Interacting with the environment and objects gives clues.
- Clues only hint at rules; the player must deduce.
- A journal keeps clue text, including after death or failure, without interpreting it.
- Rules are stated only after passing, in the record documents.
- Every deadly rule has at least one reachable clue **(Proposed)**.

### 3.13 Equipment and Found Items
- Players can normally enter with nothing; only missions designed around an item require it.
- Sources: free A.R.C. supply, shop (SP), found in missions.
- A required item neither owned nor affordable is lent by A.R.C. **(Proposed)**.
- Each mission sets which found items can be taken home, including special items not sold.
- Take-home items move to Storage on passing and can be owned only once. An owned item never appears in that map again; if lost, it can be bought back in the shop.
- Core provides "use on object"; each mission decides what reacts.

## 4. Anomaly and Rule System
One primary anomaly per mission with unique appearance, behavior, activity and danger conditions, and fixed rules.
| Group | Contents |
|---|---|
| Identification | ID, designation, name, alias, portrait, mission IDs |
| Classification | Type, Threat Level, difficulty reference, containment and research status |
| Appearance | Description, size, shape, features, images/animations, manifestations |
| Lore | Origin, history, discovery location, related events, unverified information |
| Behavior | Movement type and pattern, detection, active/inactive conditions, interaction response |
| Rules | ID, name, description, trigger, effect, consequence, discovery clue, priority |
| Attack | Type, trigger, range, conditions, behavior, hit condition, warning, cooldown |
| Survival | Avoidance, safety, risk reduction, exit and success conditions |
| Discovery | Unknown, encountered and recorded information, visibility rules |

An attack starting is distinct from an attack hitting.

## 5. Survival and Death
- HP is always 1; no upgrades or healing.
- A successful supernatural hit kills immediately.
- Resurrection is infinite but gives no immunity. A.R.C. does not understand the entity.

### 5.1 On Death
1. Mission becomes Failed; saved map deleted.
2. All carried items are lost, including permanent ones.
3. SP_after = max(0, SP_before − P); P not finalized.
4. Death and resurrection statistics update.
5. Database records Encountered; Recorded stays locked until passed.
6. Mission stays in the pool; return to base; draw next.

Storage items are always safe.

### 5.2 Failure Without Death
A mission can fail by its own criteria, even while the player is at base. SP and item penalties are set per mission; items already at base are not taken **(Proposed)**.

## 6. Rewards and Currency
- SP buys items, unlocks content and supports progression.
- Reward = Base Difficulty Reward + optional, investigation and discovery bonuses. Values not finalized.
- Replay pays 50% of the first payout, on every pass.
- Statistics: current, earned, spent, lost, highest held.

## 7. Inventory and Items
- Storage: unlimited and safe.
- Carried Inventory: limited by total weight, not slots.
- Current Weight = sum(weight × quantity). Remaining = capacity − current. Capacity not finalized.
- Categories: Tools, Consumables, Investigation Equipment, Special Items.
- Item: ID, name, category, description, icon, weight, price, type, effect, usage condition, consumable status, stack limit, availability.
- Supply Department sells Permanent Items and Consumables for SP. Permanent items can be lost on death; consumables are counted by quantity.
- Items assist observation, investigation, interaction, preparation and limited survival; they never disable a rule or remove the core challenge.

### 7.1 Values (Proposed)
Carry capacity 10. Starting SP 40 (confirmed 2026-12-28).

| Item | Weight | Price (SP) | Limit |
|---|---|---|---|
| Marking chalk (consumable) | 1 | 5 | 10 |
| Flashlight | 2 | 30 | 1 |
| Audio recorder | 3 | 50 | 1 |
| Field camera | 5 | 80 | 1 |

Item descriptions and effects (Proposed, text in `src/core/inventory.ts`): the Supply Department and Storage show category, description, effect, weight, price and whether it is used up. Storage lists only items the player has. Effects other than chalk apply once a mission uses them.

Training Room only: reward 20, death penalty 10, failure penalty 5. Rejecting costs nothing.

Mission 001 (confirmed): base 30, optional 10, discovery 10, death penalty 10, failure penalty 0. Balance rule: SP stays scarce; check every reward or price change against total shop cost and replay income.

## 8. Anomaly Database
| Status | Meaning |
|---|---|
| Unknown | Not entered or encountered |
| Encountered | Met, mission not yet passed |
| Recorded | Passed; full entry and rules unlocked |

- Encountered entries may show identity (or hidden identity), status, discovered classification, limited information and history; never full rules, origin, behavior or survival conditions.
- Recorded entries may show ID, name, designation, portrait, classification, Threat Level, background, appearance, behavior, rules, survival information, history.
- Definitions are shared content; discovery progress is per player.

## 9. Story and World
### 9.1 A.R.C.
A generally legitimate organization that detects, investigates, classifies and contains anomalies, protects civilians and keeps global stability. It has secrets. Not every anomaly can or should be destroyed.
### 9.2 Player and Protective Entity
The player's fieldwork gives A.R.C. valuable data. A mysterious entity bonded with them: it resurrects them but does not prevent attacks, failure, item loss or SP loss. Its origin, identity, motives, choice and relationship are unknown.
### 9.3 Mysteries
1. What is A.R.C. hiding?
2. Where do anomalies come from?
3. Why does each follow different rules?
4. Are anomalies connected?
5. Why did the entity choose the player?
6. What does it gain?
7. Can the bond be escaped or ended?

### 9.4 Delivery
Gradually, through Communication and Operations Terminals, Research Archive, Personal Journal, Database, shop descriptions, documents and base changes.

## 10. Main Base
Explorable top-down 2D map: small, central, institutional, liminal undertone, isolated. Cold fluorescent light, long corridors, no outside windows, odd room proportions, restricted areas, abnormal clocks and screens.
| Area | Contents |
|---|---|
| Operations Center | Assignment, Operations and Communication Terminals, Status Monitor |
| Research Room | Database, Research Archive, Personal Journal |
| Supply Room | Supply Department, Equipment Storage |
| Personal Quarters | Bed, desk, locker, manual save |
| Mission Transition Chamber | Preparation checkpoint, Mission Gate; records entry |
| Restricted Sector | Story progression |

Controls (proposed): WASD/arrows move, E interact, mouse for interface.

Opening a menu during a mission does not pause it.

### 10.1 UI
- HUD: status, SP, assignment indicator, interaction prompt, notifications.
- Assignment Terminal: details, briefing, equipment, Enter/Return, Reject, Passed missions tab, Suspended status, completion notice.
- Database: list, search/filter, status, detail, locked and recorded information.
- Inventory: storage, detail, quantity, weight, carried, capacity, remaining, prepare/remove; blocked when overweight.
- Operations Terminal: overview, statistics, mission history, death and SP records, notifications.

## 11. Save System and Player Data
### 11.1 Saving
Autosave on completion, failure, rejection, exit, entry, purchases, inventory changes, database updates, document unlocks, progression changes and safe checkpoints; during a mission after every significant change **(Proposed)**. Manual save in Personal Quarters.
### 11.2 Principles
- Unique Player ID, independent data.
- Saves reference content IDs; definitions are not copied.
- Save Version supports structure changes.
- When an update changes a mission with a suspended map: progress is kept if the mission's core (rules, objectives, puzzles) is unaffected; otherwise the map restarts, clues are kept and there is no penalty.
- Leaving mid-mission follows 3.7 and 3.8.
- Results are processed once, preventing duplicate rewards or wrong item loss.
- Browser save first, with export/import **(Proposed)**. All saving goes through one module so online saves can be added later without changing missions.

### 11.3 Core Save Data
| Group | Fields |
|---|---|
| Identity | Player ID, Employee ID, name, join date, save version |
| Status | Location, mission ID, assignment ID, status (Assigned, Entered, Suspended, Resolved), last save |
| Progression | SP, unlocked content, flags, story progress |
| Inventory | Owned, quantities, storage, carried, equipped, loadout |
| Missions | Completed, failed, participated, history, replay records, first-pass payout, owned take-home items, active or suspended snapshot |
| Anomalies | Encountered, recorded, discovered information, archives |
| Settings | Master, music, SFX volume, language, controls, display |

History record: run ID, mission ID, difficulty, run type, start, end, result, death count, SP reward and loss, items lost, objectives. One run covers all visits until completed or failed.

### 11.4 Statistics
| Group | Fields |
|---|---|
| Play | Total time, first play, last login, sessions |
| Survival | Deaths, resurrections, escapes, longest survival, longest consecutive |
| Missions | Entered, completed, failed, normal and replay runs, completions by difficulty, objectives, items lost |
| Currency | Earned, spent, lost, highest held |
| Research | Encountered, recorded, information, documents |

Stored summaries stay synchronized with history.

### 11.5 Derived Data (not stored)
HP and max HP (1); carried weight, remaining capacity, overweight flag; item totals; completion, failure and replay rates; discovery rate; unknown count (total − encountered-not-recorded − recorded); net SP (earned − spent − lost); longest survival; pool eligibility; available replays.

## 12. Mission Module Architecture
```text
src/core/     base, save, inventory, shop, rewards, database
missions/     REGISTRY.md, CONTRACT.md, _template/, m001/ (mission, anomaly, map, logic)
```
### 12.1 Contract (Proposed)
- Core gives carried items, run type, saved snapshot.
- Mission reports completed, failed, dead or exited, plus information, used items, state.
- Mission provides saveState() and loadState(); core does not interpret the snapshot.
- Core handles SP, item loss, history, saving, next draw.
- Each mission provides its own view; core supplies input, menus, inventory, clues, saving and death. A view or mechanic used by one mission stays in its folder and can be reused; it moves to core only if several need it.

## 13. Core Use Cases
| Use case | Flow |
|---|---|
| UC-01 New mission | Process result, check pool, draw and display, or show completion notice |
| UC-02 Prepare | Open storage, select, check weight, save loadout |
| UC-03 Enter | Check assignment and equipment, transition, mark Entered, create run record |
| UC-04 Complete | Reward, update history, IDs, database, save, return, draw |
| UC-05 Die | Mark Failed, apply losses, update records, save, resurrect, draw |
| UC-06 Exit | Use exit point, save snapshot, mark Suspended, return |
| UC-07 Return | Prepare, enter, load snapshot, continue run |
| UC-08 Reject | Check permission, delete saved map, return to pool, draw |
| UC-09 Replay | Pick completed mission, prepare, run, 50% reward on every pass, normal penalties |
| UC-10 Purchase | Select, check SP, deduct, add, update statistics, save |
| UC-11 Discover | Enter, record Encountered, save information, unlock Recorded on passing |
| UC-12 Save | Manual updates Last Save Time; auto keeps SP, inventory, history, discovery consistent |

## 14. Content Expansion
New missions, anomalies, items, documents and story entries use unique IDs and never reset progression, lose history or change existing rules.

## 15. Open Items
- Carry capacity, item list, weights, prices.
- SP rewards, bonuses, death penalty; cost of rejecting, if any.
- Penalties for failure without death.
- First mission and anomaly.
- Base tilemap and technology choice.

Map sizes and failure criteria are defined per mission. Unconfirmed values are not official. No systems outside this document are included.
