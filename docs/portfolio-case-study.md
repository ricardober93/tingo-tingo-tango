# Portfolio Case Study

## Summary

`Tingo Tingo Tango` is a local browser game built as a frontend portfolio piece. The project uses React on top of a pure game domain, adds `zustand` as the application state layer, and demonstrates browser APIs in ways that affect gameplay rather than just adding decoration.

## Why This Project Works As Portfolio Material

Most small frontend game demos collapse everything into one component tree and a few `useState` calls. This project does the opposite:

- the rules are isolated in explicit domain services
- the React layer consumes derived state
- browser-specific behavior is behind adapters
- randomness is deliberate and inspectable
- audio is procedural and state-driven

That makes the repo useful in a code review, not only in a screen recording.

## Architecture

### Domain layer

The game domain is expressed as explicit services with named transitions:

- setup
- ready
- playing
- round-result
- session-summary

The main flow lives in readable functions:

- `beginSession`
- `startRound`
- `passTurn`
- `triggerTango`
- `acknowledgeResult`
- `interruptVisibility`

Selectors derive:

- current player
- tension level
- leaderboard
- next valid player rotation
- session metrics

### Application layer

`zustand` owns the app-facing store. The store calls domain services and exposes pragmatic actions for the UI:

- start session
- start round
- pass token
- acknowledge result
- reset session
- update preferences

The orchestration hook handles:

- timer scheduling
- audio syncing
- visibility interrupts
- immersive browser features
- persistence

The active playback loop is intentionally local to the stage experience. Tension and audio meter state update there, not in the global store, so active rounds avoid app-wide rerenders.

### Adapter layer

Adapters isolate platform behavior:

- `audio/`
- `browser/`
- `random/`
- `storage/`

That keeps browser globals out of the domain and makes the boundaries explicit.

## Randomness Model

This project highlights randomness as a design problem, not just an implementation detail.

The round seed is created from browser crypto when available. A deterministic PRNG then produces a shaped timing sample from a triangular distribution within fixed bounds.

That gives three practical benefits:

- better game feel than flat sampling
- repeatable testing
- a model that can be explained in an interview or portfolio walkthrough

## Browser APIs

### Audio

The Web Audio graph uses a low procedural bed that intensifies with round progress. Pass and tango events add short synthesized accents.

### Visibility

If the document becomes hidden during a live round, the round is invalidated and reset. This is a practical integrity rule, not just a lifecycle demo.

The app also persists interrupted sessions locally. A recent saved session restores safely on reload, while a saved in-progress round comes back as a ready-to-restart state instead of resuming an invisible timer mid-stream.

### Immersive mode

Wake lock and fullscreen are optional toggles. They activate only when supported and never block the core experience.

### Haptics

Vibration is optional and only used when the browser supports it.

## Testing And Validation

The implementation includes:

- service tests for valid progression and invalid session setup
- randomness tests for bounds and deterministic replay
- adapter tests for support detection boundaries
- session restore tests for recent vs stale persisted state
- app-shell tests proving portfolio mode does not change gameplay flow

The project also passes:

- lint
- test
- production build

### What each check proves

- `npm run lint`: React hooks, refs, and TypeScript-facing code patterns stay consistent during the runtime split.
- `npm run test:run`: game transitions, randomness, persistence, and UI shell behavior remain correct under change.
- `npm run build`: the production bundle still compiles cleanly after the session/runtime refactor.

## What I Would Extend Next

- visual round replay based on stored seed metadata
- richer visualizer output from the analyser node
- multiplayer modifiers such as reverse direction or speed rounds
- a stronger motion system for elimination states
