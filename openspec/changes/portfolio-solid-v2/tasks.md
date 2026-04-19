## 1. Presentation and product framing

- [x] 1.1 Standardize all app copy and primary docs to English
- [x] 1.2 Add explicit `play` and `portfolio` UI modes, with the technical panel hidden by default
- [x] 1.3 Tighten scene copy and footer/header presentation so the default experience reads as a product instead of a debug surface

## 2. Runtime architecture and persistence

- [x] 2.1 Remove frame-driven state from the global store and introduce a local playback hook
- [x] 2.2 Keep the session controller responsible for domain transitions, adapters, and persistence while playback owns tension/audio loop state
- [x] 2.3 Add versioned session persistence with conservative restore behavior for interrupted sessions
- [x] 2.4 Replace the ad hoc session ID generator with a crypto-backed approach and fallback

## 3. Accessibility and interaction quality

- [x] 3.1 Add visible focus styles, live-region announcements, and alert semantics for validation feedback
- [x] 3.2 Respect reduced-motion preferences for non-essential stage motion
- [x] 3.3 Harden the pass interaction against accidental double-triggering and invalid phases

## 4. Validation and portfolio evidence

- [x] 4.1 Expand automated tests for restore behavior, round interruption handoff, and runtime/play mode isolation
- [x] 4.2 Update the case study with a verification section that explains what each check proves
- [x] 4.3 Run project verification and leave the change in a ready-to-review state
