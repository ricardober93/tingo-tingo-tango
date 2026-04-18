## ADDED Requirements

### Requirement: Audio tied to game intensity
The system SHALL map game state to audio behavior so that tension increases as a round approaches its hidden deadline.

#### Scenario: Start round audio after user gesture
- **WHEN** a player starts the game from an allowed user interaction
- **THEN** the system MUST initialize or resume audio playback in a browser-compliant way

#### Scenario: Increase tension during round
- **WHEN** the round advances toward its hidden deadline
- **THEN** the system MUST adjust one or more audio properties to communicate rising tension

### Requirement: Event feedback for pass and tango moments
The system SHALL provide immediate feedback for major interaction events such as pass actions and round elimination.

#### Scenario: Pass feedback
- **WHEN** a pass is accepted during active play
- **THEN** the system MUST trigger feedback that makes the transfer of control perceptible

#### Scenario: Tango feedback
- **WHEN** a player is eliminated by the tango event
- **THEN** the system MUST trigger a distinct feedback pattern that clearly differs from normal pass feedback

### Requirement: Progressive enhancement for haptics and motion
The system SHALL enhance supported devices with haptic and motion cues without making them required for core play.

#### Scenario: Device supports optional haptics
- **WHEN** the browser exposes a supported haptic capability and the user has not disabled it
- **THEN** the system MAY trigger haptic feedback for key moments in sync with the experience

#### Scenario: Device does not support optional feedback
- **WHEN** an optional feedback API is unavailable
- **THEN** the system MUST preserve a complete playable experience through non-haptic cues
