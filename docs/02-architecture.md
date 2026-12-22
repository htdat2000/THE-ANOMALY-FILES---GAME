# Architecture
Stack: see adr/0001-stack.md.

- src/main.ts: creates the Phaser game and registers scenes.
- src/core/: shared systems. Keep logic free of Phaser imports where possible so it can be tested in Node.
- missions/: one folder per mission; contract in missions/CONTRACT.md (finalized in US-002).
