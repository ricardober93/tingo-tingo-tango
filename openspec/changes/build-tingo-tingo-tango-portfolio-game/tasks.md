## 1. Project foundation

- [x] 1.1 Scaffold the React + Vite + TypeScript project and establish the base `src` folder boundaries for app, domains, features, adapters, ui, and lib
- [x] 1.2 Set up baseline styling, theme tokens, and a visual direction that supports a portfolio-grade game presentation
- [x] 1.3 Add linting, formatting, and testing setup appropriate for reducer and utility-level validation

## 2. Core game domain

- [x] 2.1 Define domain models for players, session settings, rounds, game phases, and randomness metadata
- [x] 2.2 Implement the reducer or state machine that governs setup, ready, playing, tango, round result, and session summary transitions
- [x] 2.3 Add selectors and domain helpers so UI and adapters consume derived state instead of duplicating rules
- [x] 2.4 Cover core round progression and invalid action handling with domain-level tests

## 3. Randomness and browser adapters

- [x] 3.1 Implement the round seed creation flow using browser entropy with a documented fallback strategy
- [x] 3.2 Implement the deterministic per-round random stream and shaped deadline sampling rules
- [x] 3.3 Build browser adapters for audio lifecycle, visibility handling, wake lock, vibration, fullscreen, and local preference persistence
- [x] 3.4 Add tests for randomness bounds, deterministic replay behavior, and adapter feature detection boundaries

## 4. React orchestration and scenes

- [x] 4.1 Create the session orchestration hook or controller that binds domain actions to adapters and timer scheduling
- [x] 4.2 Build scene-level UI for setup, ready, active play, round result, and session summary
- [x] 4.3 Add motion and feedback hooks so the play scene visibly reflects passes, rising tension, and tango resolution
- [x] 4.4 Ensure presentational components remain derived from shared state rather than re-implementing game logic

## 5. Audio and polish

- [x] 5.1 Build the Web Audio graph for tension pulse, pass feedback, and tango payoff with gesture-safe initialization
- [x] 5.2 Add optional haptic and visualizer enhancements that degrade gracefully on unsupported devices
- [x] 5.3 Tune timing, motion, and sound together so the shaped randomness feels dramatic rather than arbitrary

## 6. Portfolio packaging

- [x] 6.1 Add an in-app or repository-level explanation of the randomness model, browser APIs, and architectural boundaries
- [x] 6.2 Document supported progressive enhancements, unsupported-browser behavior, and the intended user flow
- [x] 6.3 Prepare shareable README or case-study assets that explain why this project is a strong frontend portfolio piece
