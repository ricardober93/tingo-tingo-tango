## ADDED Requirements

### Requirement: Local playback runtime isolation
The system SHALL keep frame-driven playback values outside the global application store.

#### Scenario: Active round playback
- **WHEN** a round is running
- **THEN** the system MUST update tension and live audio meter state through a local playback runtime instead of global store writes

### Requirement: Session restoration after interruption
The system SHALL persist interrupted sessions locally and restore them conservatively when they are still fresh.

#### Scenario: Restore a recent session
- **WHEN** a recent persisted session is loaded after refresh or re-entry
- **THEN** the system MUST restore a valid game snapshot and guide the user back into a safe continuation flow

#### Scenario: Restore a saved live round
- **WHEN** the persisted snapshot represents an in-progress round
- **THEN** the system MUST restore it into a restart-ready state instead of resuming the hidden countdown mid-round

#### Scenario: Ignore stale or invalid payloads
- **WHEN** the persisted session payload is stale, invalid, or version-mismatched
- **THEN** the system MUST discard it and fall back to a clean setup state
