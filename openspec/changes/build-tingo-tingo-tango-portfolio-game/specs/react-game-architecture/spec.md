## ADDED Requirements

### Requirement: Pure game rules layer
The system SHALL keep core game rules and state transitions in a pure domain layer that can execute without direct dependency on React or browser globals.

#### Scenario: Evaluate a state transition
- **WHEN** the application processes a valid game action
- **THEN** the domain layer MUST return the next state from explicit inputs only

#### Scenario: Prevent side effects in rules
- **WHEN** game rules are evaluated
- **THEN** the rules layer MUST NOT directly access browser APIs, timers, audio objects, or DOM state

### Requirement: Application orchestration layer
The system SHALL use React as an orchestration layer that binds domain state, user intents, and adapter-driven side effects.

#### Scenario: UI dispatches a user intent
- **WHEN** a player interacts with the interface
- **THEN** the application layer MUST translate that interaction into a domain action before updating presentation

#### Scenario: Browser effect responds to state
- **WHEN** the active game state changes in a way that requires audiovisual or platform behavior
- **THEN** the application layer MUST notify the relevant adapter without moving that logic into presentational components

### Requirement: Presentational scene boundaries
The system SHALL organize the interface into scene-level views that reflect the current game phase.

#### Scenario: Enter play scene
- **WHEN** the session transitions into active play
- **THEN** the system MUST render the play-focused scene using derived state instead of re-implementing rules in the view

#### Scenario: Enter result scene
- **WHEN** a round ends
- **THEN** the system MUST render a result-oriented scene that reads from shared session state and exposes only valid next actions
