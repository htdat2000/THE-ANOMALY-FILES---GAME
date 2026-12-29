# Mission Design: The Last Guest
Status: Approved by PO, 2026-12-28 (US-010)

## 1. Pitch
- Core idea: a closed roadside motel where something is still checking in guests.
- What the player learns (spoiler): after three knocks from inside a room, leave that door shut until the handle stops.
- Feeling: isolation, curiosity, uncertainty, slow-building dread.

## 2. Mission Card
| Field | Value |
|---|---|
| Mission ID / code / version | m001 / AF-001 / 1 |
| Anomaly ID | a001 |
| Difficulty | Easy |
| Type | Investigation / Survival |
| Estimated time | 10-15 minutes |
| Perspective and controls | Top-down 2D with limited light; WASD/arrows, E interact |
| Exit allowed | Yes, at the car in the parking lot |
| Rejectable | Yes |
| Required equipment | None |

A.R.C. briefing: A roadside motel closed for several years keeps appearing in missing-person files. It has no staff or management, yet its guest registration system is still adding entries. Investigate the property, recover the original guest registry and bring back any related evidence. Avoid unnecessary damage.

## 3. Anomaly
| Field | Value |
|---|---|
| ID / designation / alias | a001 / ARC-001 / The Night Clerk |
| Type / Threat Level | Intelligent Presence / Low |
| Appearance | A human silhouette seen behind guest-room doors; never confirmed |
| Origin and history | Guests reportedly went missing and the records were never recovered. Former employee, missing guest or something else: unknown |
| Movement and detection | Stays inside guest rooms; knocks and moves the handle when the player comes to the door |
| Active / inactive when | Active all mission; encounters happen at fixed doors |

## 4. Supernatural Rules (hidden until passed)
| Rule | Trigger | Warning sign | Consequence | How to survive | Clues |
|---|---|---|---|---|---|
| R1: Three Knocks | Player comes to a marked door: three evenly spaced knocks from inside | Handle starts moving after the third knock | Opening the door while the handle moves: death | Leave it shut; the handle stops after 10 s | C1, C2, C3 |

Marked doors:
- Room 7 (holds the office key): knocks on first approach. After the handle stops, it is safe to open.
- Room 12 (sealed, nothing needed inside): knocks on every approach; opening it during the handle movement kills.
- Room 3: knocks once, on the first approach after the registry is taken. It tests what the player learned.

Mission rules (environment): emergency lights flicker (visual only). Some doors open, some are locked. The reception computer adds registrations with no network. All events are scripted.

## 5. Clues
| Clue | Where | Text shown | Points to |
|---|---|---|---|
| C1 Guest complaint | Reception desk | "Three knocks, from inside my room. I was the only one in there. Then I was not." | R1 |
| C2 Maintenance note | Laundry clipboard | "Rm 12 handle again. Wait till it quits before you go in. Don't ask me why. Key to the office is in 7." | R1 |
| C3 Night tape | Cassette, manager's office | "...third one. Don't. It's still turning... wait... wait... there." | R1 |

Intended deduction: the knocks are a warning, and a door is safe again only once the handle is still.

## 6. Map and Flow
- Areas: parking lot (spawn, car), reception, guest corridor (Rooms 1-7 and 12), laundry room, manager's office (locked).
- Interactables: computer, guest book, complaint, clipboard, room doors, office key, cassette, original registry, car.
- Flow: arrive > reception (C1) > sign guest book > laundry (C2) > Room 7 knocks > wait, take key > office (registry, cassette) > Room 3 knocks > car.

## 7. Objectives and Endings
| Objective ID | Objective | Required | Done when | SP |
|---|---|---|---|---|
| investigate | Investigate the motel | Yes | Guest book signed | 0 |
| registry | Recover the original registry | Yes | Player leaves with it | 0 |
| rule | Find the pattern | No | Two clues found | 10 |
| tape | Recover extra evidence | No | Player leaves with the cassette | 10 |

Base reward on completion: 30 SP (50 SP with both optional objectives).

The car offers:
- **Return to base** (suspend), always.
- **End assignment**, with a confirm. With the registry: completed. Without it: failed.

Penalties: death 10 SP and all carried items ; failure 0 SP, no items taken, no reward, mission returns to the pool.

## 8. Items and State
- Office key, registry, cassette: mission state only. None enter the inventory or can be taken home.
- Saved in the mission snapshot: player position, opened doors, key/registry/cassette held, guest book signed, clues found, knock events (including time left), elapsed time.
- Core handles: clue journal, rewards, completion.
- While away: nothing changes.

## 9. Record Entry (unlocked on passing)
**ARC-001, The Night Clerk.** An unidentified presence in an abandoned motel. It knocks three times from inside a guest room, then tries the handle. A door must stay shut until the handle is still. Its origin and link to the missing guests are unknown.
The recovered registry has entries dated after the motel closed. One names a person who has not been identified.

## 10. Ready to Build?
- [x] Every deadly rule has a warning sign and a reachable clue
- [x] Rules are consistent
- [x] Passable with no equipment
- [x] No item cancels a rule
- [x] Exit, resume, reject and death fit contract v1
- [ ] Solvable by someone who doesn't know the answer (check in US-012)
- [ ] New code: motel map and view, knock timing and sound, doors and death trigger, evidence state, car menu, objectives. Needs US-009 for journal and record.
