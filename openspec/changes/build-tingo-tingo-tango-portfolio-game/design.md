## Context

The repository is starting empty, which makes this a greenfield portfolio project rather than an incremental product change. The goal is not only to ship a playable browser game, but also to make the codebase itself presentable: a reviewer should be able to understand how game rules, audiovisual effects, and browser integrations are composed without reading through tangled component logic.

The project is intended for React with Vite, and the brief emphasizes three technical themes:

- browser APIs, especially audio
- interesting randomness logic rather than naive `Math.random()` calls
- frontend architecture that is worth highlighting in a portfolio review

This combination suggests a design where the game engine remains mostly pure and deterministic, while browser capabilities are wrapped in adapters and activated as progressive enhancement.

## Goals / Non-Goals

**Goals:**
- Build a one-device "tingo tingo tango" experience that works as a polished portfolio piece.
- Use React as the orchestration layer, not as the place where game rules live.
- Treat sound as part of gameplay, not cosmetic garnish.
- Use browser-native entropy and lifecycle APIs to make the experience feel intentional and technically rich.
- Keep the codebase explainable through clear boundaries between domain logic, UI, and platform integrations.

**Non-Goals:**
- Real-time online multiplayer.
- Backend persistence, matchmaking, or user accounts for the first version.
- Heavy graphics stack such as Canvas/WebGL unless later needed for a specific visual effect.
- Over-optimizing around unsupported APIs instead of using progressive enhancement.
- Building a generic mini-game engine intended for multiple games.

## Decisions

### 1. Use React + Vite + TypeScript as the application foundation

The application should use the Vite React TypeScript scaffold. Vite keeps startup and feedback fast for a portfolio project, while TypeScript makes the architecture legible by turning game states, actions, and adapter contracts into explicit types.

Why this over plain JavaScript:
- the architecture itself is part of the showcase
- the game will benefit from typed state transitions and event contracts
- seeded randomness, session state, and browser adapters are easier to reason about with explicit models

Alternative considered:
- Plain React + JavaScript would reduce setup overhead, but it weakens one of the portfolio goals: showing intentional frontend architecture.

### 2. Model gameplay as a finite state machine expressed through explicit domain services, exposed through a lightweight Zustand store

The game loop should be represented as explicit phases rather than scattered booleans. The domain should expose named services for the core transitions such as:

- `setup`
- `ready`
- `playing`
- `round-result`
- `session-summary`

For example:

- `beginSession`
- `startRound`
- `passTurn`
- `triggerTango`
- `acknowledgeResult`
- `interruptVisibility`

React components dispatch user intents through a small Zustand application store, but they do not decide the rules of the game directly. Zustand is used as the pragmatic React-facing state layer, while the domain services remain the source of truth for transitions.

Why this over local component state everywhere:
- it makes the flow explainable in a portfolio walkthrough
- it keeps gameplay testable without rendering components
- it allows audio, haptics, and timers to subscribe to state changes rather than becoming hidden side effects

Alternative considered:
- A single reducer would keep transitions centralized, but it becomes harder to read once timers, audio, browser interruptions, and session flow all converge in one switch.

### 3. Separate the frontend into domain, application, adapters, and presentation layers

Recommended shape:

```text
src/
  app/                # bootstrapping, providers, shell
  domains/
    game/             # services, selectors, models
  features/
    session/          # hooks that orchestrate a running game
  adapters/
    audio/            # Web Audio graph + scheduler
    random/           # crypto entropy + seeded generator
    browser/          # wake lock, visibility, fullscreen, vibration, share
    storage/          # local persistence for stats/settings
  ui/
    scenes/           # setup, play, result, summary
    components/       # reusable visual pieces
  lib/
    utils/            # formatting, math, timing helpers
```

Why this over featureless folder sprawl:
- it exposes architectural intent immediately
- it lets the domain layer stay framework-light
- it makes browser APIs look like replaceable integrations rather than global calls sprinkled across components

Alternative considered:
- A purely feature-based structure is simpler at first, but it can hide the distinction between pure logic and platform side effects.

### 4. Build audio around Web Audio API with procedural tension first, assets second

Audio should be implemented with `AudioContext` and a small graph of nodes rather than only pre-recorded clips. The first version can synthesize:

- a pulse or heartbeat loop whose tempo ramps as the secret deadline approaches
- pass sound accents triggered on user interaction
- a short "tango" burst for elimination
- optional visualizer data from `AnalyserNode`

This makes sound part of the system design and avoids needing a large media pipeline for the first version.

Why this over using only audio files:
- procedural audio showcases browser capability more clearly
- ramping tempo and filter changes can reflect internal game state in real time
- it keeps the project lightweight and technically distinctive

Alternative considered:
- Audio files are easier to tune artistically, but they hide the technical value the project wants to demonstrate.

### 5. Use shaped randomness: browser entropy for seed creation, deterministic generator for replayable round logic

Randomness should not be based on ad hoc `Math.random()` calls inside components. Instead:

1. Use `crypto.getRandomValues()` to create high-quality round entropy.
2. Derive a per-round seed and initialize a deterministic PRNG stream.
3. Use that stream to sample:
   - the hidden round deadline
   - small jitter in pass feedback or animation variance
   - optional round metadata for a debug/replay panel

The deadline should come from a shaped distribution rather than a flat one. For example, a triangular or weighted range can avoid too many anticlimactic ultra-short or ultra-long rounds while still feeling unpredictable.

Why this over direct uniform randomness:
- it is easier to explain fairness
- it produces a better "game feel"
- it allows deterministic replays or debug overlays without losing strong entropy at round start

Alternative considered:
- Pure cryptographic randomness for every event is simple, but harder to inspect and tune as a gameplay system.

### 6. Treat browser integrations as progressive enhancements

The base game must remain playable without non-essential APIs. Enhancements should layer on when supported:

- Page Visibility API pauses or soft-suspends active play when the tab is hidden
- Screen Wake Lock keeps the display awake during live rounds when available
- Vibration API adds haptic punctuation on supported mobile devices
- Fullscreen API makes local party play feel more intentional
- Web Share API can share results or a generated session card later if desired

Why this over making them mandatory:
- portfolio reviewers can still run the project anywhere
- unsupported APIs become graceful examples of progressive enhancement
- the architecture stays robust across browsers

Alternative considered:
- Building around one "ideal" browser would reduce fallback complexity, but weakens the demo's resilience.

### 7. Use Web Animations API for stateful motion that mirrors the game engine

Instead of relying only on CSS transitions, the project can use Web Animations API for motion that is triggered by gameplay events, such as:

- token passing bursts
- ring pulses synced to audio intensity
- result-state transitions with controlled playback timing

This creates a stronger bridge between system state and presentational motion.

Why this over CSS-only motion:
- animation instances can be started, canceled, or retimed from the application layer
- it matches the "browser APIs on display" goal

Alternative considered:
- CSS animations are simpler for static decoration, but less expressive for event-driven choreography.

## Risks / Trade-offs

- [Risk] Audio context policies require user gesture before playback → Mitigation: gate audio initialization behind an intentional "start game" interaction and show audio status in the UI.
- [Risk] Too many browser APIs can make the project feel gimmicky → Mitigation: only keep APIs that improve gameplay or polish; treat the rest as optional enhancements.
- [Risk] Randomness may feel unfair even when technically valid → Mitigation: shape the timer distribution, add bounded ranges, and optionally expose a "how randomness works" panel in the portfolio narrative.
- [Risk] Reducer/state machine architecture can feel heavy for a small game → Mitigation: keep the domain model focused on round flow and avoid abstracting beyond current needs.
- [Risk] Procedural audio can sound cheap if poorly tuned → Mitigation: limit the palette to a few deliberate sounds and supplement later with light samples only if needed.
- [Risk] Mobile browser support for wake lock, vibration, and fullscreen is inconsistent → Mitigation: feature-detect each integration and never block core play.

## Migration Plan

Because this is a greenfield project, migration is mainly sequencing rather than rollout:

1. Scaffold Vite React TypeScript app shell.
2. Establish domain models, services, and selectors before building final visuals.
3. Add adapter boundaries for random, audio, and browser lifecycle APIs.
4. Implement presentation scenes around the existing game engine.
5. Add progressive enhancements and portfolio-facing documentation.

Rollback strategy is simple at this phase: disable individual adapters without affecting the core service-driven game loop.

## Open Questions

- Should the first release focus purely on pass-and-eliminate gameplay, or include optional modifiers such as speed rounds or reverse direction?
- Do we want a visible "fairness/debug" panel in the live UI, or keep that only for documentation and code walkthroughs?
- Should the visual style lean party-game playful, retro-arcade tense, or minimalist editorial-tech for stronger portfolio differentiation?
- Is local score persistence enough for the first version, or would a generated share card add more portfolio value than complexity?
