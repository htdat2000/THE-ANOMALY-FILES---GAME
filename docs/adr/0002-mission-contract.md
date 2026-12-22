# ADR-0002: Mission contract v1

Status: Accepted
Date: 2026-12-22

## Context
Missions are independent modules with their own views. Core must save, resume and apply results without knowing mission internals.

## Decision
A mission is a `MissionModule` (definition plus factory). It reports progress to a `MissionHost` as it happens, ends a visit with one of four results, and stores its map as opaque JSON.

## Alternatives considered
| Option | Pros | Cons | Why not |
|---|---|---|---|
| Report clues and used items only with the result (draft) | Fewer calls | Lost or out of step if the tab closes | Breaks resume |
| Core models doors, items, puzzles | Uniform saves | Core changes for each new mission | Against module independence |

## Consequences
Missions are testable without Phaser. Each mission must keep `saveState()` complete and bump `version` when old state stops loading. Replay multiplier is a core constant, not a per-mission field (half the first payout, GDD 3.9).
