## Why

This project is an opportunity to build a portfolio piece that feels playful while still demonstrating serious frontend engineering. A browser-based "tingo tingo tango" game can showcase React architecture, browser-native capabilities, and a more thoughtful approach to randomness and game feel than a typical demo app.

## What Changes

- Create a React + Vite game concept centered on one-device rounds of "tingo tingo tango" for local play.
- Design the experience around browser-native capabilities, especially Web Audio for tension-building sound and feedback.
- Define a randomness model that feels unpredictable to players while remaining intentionally shaped, inspectable, and fair enough to explain in a portfolio walkthrough.
- Structure the frontend so the game engine, UI state, browser integrations, and audiovisual effects are separated and easy to reason about.
- Include a polished presentation layer that makes the project worth sharing as a portfolio case study, not just as a toy interaction.

## Capabilities

### New Capabilities
- `game-session-loop`: Round lifecycle, player setup, hidden countdown, pass interactions, elimination, and restart flow for a local tingo tingo tango session.
- `react-game-architecture`: Frontend architecture that separates pure game logic, React state orchestration, browser adapters, and visual presentation.
- `adaptive-audio-and-feedback`: Real-time audio, motion, and optional haptic feedback tied to game state to create tension and payoff.
- `shaped-randomness-engine`: Random countdown and event timing driven by browser-safe entropy with a clearly defined fairness model and optional replay/debug visibility.
- `browser-engagement-features`: Supporting browser APIs such as page visibility handling, fullscreen support, wake lock, and sharing or score persistence where available.

### Modified Capabilities
- None.

## Impact

- New frontend application scaffold based on Vite and React.
- New domain model for players, rounds, timers, random seeds, and audiovisual cues.
- New browser API integrations including Web Audio API and Web Crypto API, with progressive enhancement for other platform features.
- New documentation and portfolio-facing project narrative explaining technical choices and tradeoffs.
