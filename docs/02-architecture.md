# Architecture
Stack: see adr/0001-stack.md.

- src/main.ts: creates the Phaser game and registers scenes.
- src/scenes/: Phaser drawing and input only.
- src/core/: shared systems. Keep logic free of Phaser imports where possible so it can be tested in Node.
- missions/: one folder per mission; contract v1 in missions/CONTRACT.md and src/core/mission.ts (ADR-0002).
