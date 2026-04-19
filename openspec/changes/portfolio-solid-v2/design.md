## Context

The original change delivered the playable architecture and the core browser API story. This follow-up keeps the same domain model and game rules, but reshapes the application shell around two concerns:

1. a better default presentation for players and reviewers
2. a cleaner separation between persistent game state and ephemeral playback state

## Decisions

### 1. Add an explicit UI mode

The application will support two top-level modes:

- `play`: default, player-facing, no technical sidebar
- `portfolio`: opt-in, reveals the technical panel and raw debugging affordances

This mode belongs to the app-facing session layer rather than the pure domain model.

### 2. Keep domain state in Zustand, move playback state local

The global store should continue owning `game`, capabilities, and app-level settings, but frame-driven values such as tension progression and live audio meter state must move into a dedicated playback hook local to the stage experience.

This keeps the store responsible for durable session state while the render loop owns ephemeral playback concerns.

### 3. Restore interrupted sessions through a persisted payload

The app will persist a versioned payload containing:

- `sessionId`
- `savedAt`
- `version`
- `game`

Restore behavior is intentionally conservative:

- stale payloads are ignored
- setup state is never restored
- a saved `playing` round restores into a ready-to-restart state instead of resuming a hidden countdown mid-stream

### 4. Accessibility should be explicit, not incidental

The app will add:

- visible focus states
- live announcements for key session events
- reduced-motion handling for non-essential stage motion
- validation errors with alert semantics

### 5. Documentation should support the review story

README and case-study content will stay concise but explicitly explain:

- domain/application/adapter boundaries
- shaped randomness
- progressive enhancement behavior
- what was validated and how
