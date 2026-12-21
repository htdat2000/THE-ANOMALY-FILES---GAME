# Mission contract (DRAFT, finalize in US-002)
Core gives: carried items, run type (normal/replay), saved snapshot.
Mission returns: completed | failed | dead | exited, plus clues found, used items, state.
Mission provides: definition (difficulty, exitable, rejectable, required items, take-home items, rewards),
its own view, failure criteria, saveState(), loadState().
Core handles: input, menus, inventory, clues, saving, death, SP, history, next draw.
