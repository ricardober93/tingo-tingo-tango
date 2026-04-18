## ADDED Requirements

### Requirement: Visibility-aware play handling
The system SHALL respond safely when the document becomes hidden or inactive during a live round.

#### Scenario: Hide the tab during play
- **WHEN** the document becomes hidden while a round is active
- **THEN** the system MUST pause, suspend, or otherwise safely handle round progression according to the chosen game policy

#### Scenario: Return to the tab
- **WHEN** the document becomes visible again after a hidden interruption
- **THEN** the system MUST guide the player back into a valid resumed or restarted flow

### Requirement: Progressive enhancement for immersive session controls
The system SHALL support browser features such as wake lock or fullscreen when available to improve one-device local play.

#### Scenario: Supported immersive feature
- **WHEN** the player enables an immersive feature on a supporting browser
- **THEN** the system MUST activate that feature through a dedicated adapter and reflect its state in the UI

#### Scenario: Unsupported immersive feature
- **WHEN** the browser does not support the requested immersive feature
- **THEN** the system MUST fail gracefully without breaking the rest of the session

### Requirement: Local preference persistence
The system SHALL preserve non-sensitive player preferences locally when browser storage is available.

#### Scenario: Save preferences
- **WHEN** a player updates supported settings such as audio, haptics, or presentation preferences
- **THEN** the system MUST persist those settings locally for later sessions

#### Scenario: Storage unavailable
- **WHEN** local preference storage is blocked or unavailable
- **THEN** the system MUST continue with in-memory settings for the current session
