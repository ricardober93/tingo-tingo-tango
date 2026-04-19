## ADDED Requirements

### Requirement: Explicit play and portfolio presentation modes
The system SHALL provide a default player-facing presentation and an opt-in portfolio presentation without changing game rules.

#### Scenario: Default play mode
- **WHEN** the application first loads
- **THEN** the system MUST present the game in play mode with the technical panel hidden

#### Scenario: Enter portfolio mode
- **WHEN** the user enables portfolio mode
- **THEN** the system MUST reveal technical context such as architecture notes, browser capability status, and randomness metadata

### Requirement: Consistent English-first product copy
The system SHALL present its primary UI and repository-facing documentation in English.

#### Scenario: Read a scene or system message
- **WHEN** a player or reviewer reads the application UI
- **THEN** the system MUST use consistent English copy for controls, messages, and scene text
