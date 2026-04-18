# Tingo Tingo Tango

A React + Vite portfolio project for a one-device local game of `tingo tingo tango`.

This build is intentionally structured to show frontend engineering decisions, not just game UI:

- `zustand` owns application state and actions.
- Domain services own the actual game rules.
- Browser APIs live in adapters for audio, visibility, wake lock, fullscreen, haptics, and storage.
- Round timing uses browser entropy plus a deterministic PRNG so the randomness model is explainable and testable.

## Run It

```bash
npm install
npm run dev
```

Useful scripts:

- `npm run build`
- `npm run lint`
- `npm run test:run`
- `npm run format`

## What The App Demonstrates

### 1. Frontend architecture

The app is split into explicit layers:

```text
src/
  app/                 app shell
  domains/game/        services, selectors, types
  features/session/    zustand store + orchestration hook
  adapters/            browser and platform integrations
  ui/                  scene components and presentation
  lib/                 small formatting helpers
```

`zustand` is used as the application state layer. The store delegates the actual game rules to explicit domain services such as `beginSession`, `startRound`, `passTurn`, and `triggerTango`, which keeps the flow readable without a large reducer switch.

### 2. Randomness with shape

Round timing is not driven by ad hoc `Math.random()` calls.

The flow is:

1. Create a seed from `crypto.getRandomValues()` when available.
2. Fall back to a timestamp-derived hash if browser crypto is unavailable.
3. Run a deterministic `mulberry32` PRNG from that seed.
4. Sample the hidden round duration from a triangular distribution inside configured bounds.

That gives the game two useful properties:

- hidden timing still feels unpredictable
- the model is deterministic enough to explain, test, and debug

The fallback strategy is documented here because it is part of the requirement: crypto is preferred, time-derived entropy is the compatibility fallback.

### 3. Browser APIs in use

- `Web Audio API`: procedural tension bed, pass accents, tango payoff
- `Page Visibility API`: resets an active round if the tab is hidden
- `Screen Wake Lock API`: optional immersive mode
- `Fullscreen API`: optional immersive mode
- `Vibration API`: optional pass/tango feedback on supported devices
- `localStorage`: preference persistence

Every non-essential API is progressive enhancement. Unsupported features fail soft and the core game remains playable.

## Gameplay Flow

1. Configure player names on one device.
2. Start a local session.
3. Begin a hidden countdown round.
4. Pass the device quickly.
5. The active holder when tango lands is eliminated.
6. Continue until one player remains.

## Verification

The current implementation has been verified with:

- `npm run lint`
- `npm run test:run`
- `npm run build`

## Portfolio Notes

This project is designed to be shared as a frontend case study, not only as a playable demo.

See [docs/portfolio-case-study.md](/Users/ricardobermudez/dev/tingo-tingo-tango/docs/portfolio-case-study.md) for a concise technical walkthrough.
