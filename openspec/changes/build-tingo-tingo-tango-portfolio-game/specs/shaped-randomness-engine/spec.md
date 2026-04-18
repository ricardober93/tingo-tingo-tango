## ADDED Requirements

### Requirement: Browser-backed entropy for round creation
The system SHALL derive each round's initial entropy from browser-provided randomness rather than relying on `Math.random()` alone.

#### Scenario: Create round seed
- **WHEN** a new round is initialized
- **THEN** the system MUST obtain entropy from a browser-safe random source and create a round seed

#### Scenario: Fallback behavior
- **WHEN** the preferred entropy source is unavailable
- **THEN** the system MUST either use a documented fallback strategy or block round start with an explicit error

### Requirement: Deterministic random stream per round
The system SHALL use the round seed to drive a deterministic random stream for gameplay decisions within that round.

#### Scenario: Recompute a round outcome
- **WHEN** the same round seed and the same decision sequence are replayed
- **THEN** the system MUST produce the same random outputs for that round

#### Scenario: Start a different round
- **WHEN** a new round receives a different seed
- **THEN** the system MUST produce an independent random stream

### Requirement: Shaped deadline distribution
The system SHALL generate hidden round deadlines from a bounded distribution designed for dramatic but fair-feeling play.

#### Scenario: Sample deadline
- **WHEN** a new active round begins
- **THEN** the system MUST choose a deadline within configured minimum and maximum bounds

#### Scenario: Avoid flat-feeling randomness
- **WHEN** the system samples round deadlines across many sessions
- **THEN** the distribution MUST be intentionally shaped rather than a naive unbounded or purely ad hoc timing choice

### Requirement: Explainable randomness metadata
The system SHALL preserve enough round metadata to explain randomness decisions in debugging, documentation, or portfolio storytelling contexts.

#### Scenario: Inspect round metadata
- **WHEN** a developer or debug mode requests round randomness details
- **THEN** the system MUST be able to report the round seed and the sampled timing outcome without exposing secret timing to active players

#### Scenario: Hide secret timing during play
- **WHEN** the game is in an active competitive round
- **THEN** the system MUST NOT reveal the exact hidden deadline to players in the normal play interface
