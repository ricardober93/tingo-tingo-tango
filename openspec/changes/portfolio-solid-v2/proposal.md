## Why

The first version of `Tingo Tingo Tango` already demonstrates good architectural separation and a playable one-device loop, but it still presents itself partly like a developer demo instead of a polished portfolio piece. The runtime loop also pushes frame-driven state through the global store, and the app does not yet restore interrupted sessions.

This follow-up change improves the project where reviewers will notice it most:

- clearer product presentation
- explicit play vs portfolio modes
- lower render pressure during active play
- accessibility and resilience upgrades
- stronger validation artifacts

## What Changes

- Standardize app copy and primary docs to English
- Introduce an explicit UI mode for `play` vs `portfolio`
- Hide the technical panel by default and reveal it only in portfolio mode
- Move frame-local playback state out of the global Zustand store
- Persist active sessions locally with a short-lived restore policy
- Improve focus handling, live announcements, reduced-motion behavior, and pass input hardening
- Expand tests to cover restore behavior, crypto-backed session IDs, and portfolio/play mode isolation

## Impact

- The app feels more like a product and less like an inspection panel on first load
- Active play avoids app-wide rerenders driven by animation-loop state
- Interrupted sessions can recover safely without corrupting round flow
- The repository tells a stronger technical story for reviewers and interviews
