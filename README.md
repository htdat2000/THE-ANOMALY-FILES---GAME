# The Anomaly Files
## Run
Needs Node 22.12+ or 24+.

    npm ci
    npm run dev        # open the printed URL
    npm test
    npm run typecheck
    npm run build

## How to work
1. New chat: attach docs/00-project-state.md, name one story ID, attach only the files it needs.
2. Build, then test it yourself. Report: did / expected / saw.
3. Say "wrap up". Replace the changed files here, commit, and update the Claude Project knowledge.

## Daily 4 hours (suggested)
0:15 read state, pick a story | 2:30 build with Claude | 0:45 test | 0:30 wrap up, commit, note ideas

## Folders
docs/  project memory (GDD: docs/05-gdd.md)
missions/_template/DESIGN.md  copy for each new mission
src/core/  shared systems
missions/  one folder per mission, plus CONTRACT.md and REGISTRY.md
