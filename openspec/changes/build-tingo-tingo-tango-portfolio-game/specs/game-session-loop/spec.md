## ADDED Requirements

### Requirement: Local session setup
The system SHALL allow a local game host to configure a one-device session with a bounded number of players before starting play.

#### Scenario: Start a valid session
- **WHEN** the host provides a supported player count and starts the session
- **THEN** the system creates a new game session and enters the pre-round ready state

#### Scenario: Reject invalid setup
- **WHEN** the host attempts to start a session without meeting the minimum setup requirements
- **THEN** the system MUST prevent the round from starting and explain what information is missing or invalid

### Requirement: Hidden deadline round flow
The system SHALL run each round as a hidden countdown where players pass control until the secret "tango" moment occurs.

#### Scenario: Pass during active round
- **WHEN** a player triggers a pass while the round is active
- **THEN** the system MUST transfer active control to the next player according to the current round rules

#### Scenario: Tango triggers elimination
- **WHEN** the secret round deadline is reached
- **THEN** the system MUST stop active passing, reveal the eliminated player, and move to a round result state

### Requirement: Multi-round session progression
The system SHALL support repeated rounds until the configured session reaches a completion condition.

#### Scenario: Continue after a round loss
- **WHEN** a round result is acknowledged and more than one eligible player remains
- **THEN** the system MUST prepare the next round using the updated session state

#### Scenario: Finish the session
- **WHEN** the session reaches its configured completion condition
- **THEN** the system MUST show a session summary with a restart path
