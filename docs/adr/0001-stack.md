# ADR-0001: TypeScript, Vite, Phaser 4, Vitest

Status: Accepted
Date: 2026-12-21

## Context
Single-player browser game, top-down base, one view per mission, browser save first. No code existed yet.

## Decision
TypeScript 6.0.3, Vite 8.4.1, Phaser 4.2.1, Vitest 5.1.2, exact versions pinned. No backend.

## Alternatives considered
| Option | Pros | Cons | Why not |
|---|---|---|---|
| Phaser 3.90 (earlier proposal) | More existing examples | Previous major line, new work goes to v4 | Nothing to migrate, so start on v4 |
| Phaser 4.3.0 | Newest | Released 2026-12-10, under two weeks old | Upgrade later if needed |
| TypeScript 7 | Faster checks | New major line | No need at this size |

## Consequences
Older Phaser 3 snippets may not work as written, especially rendering effects. The production bundle is about 1.4 MB (357 kB gzipped), mostly Phaser.
