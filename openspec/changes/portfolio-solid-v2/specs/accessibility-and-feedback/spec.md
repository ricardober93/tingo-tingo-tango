## ADDED Requirements

### Requirement: Accessible gameplay feedback
The system SHALL expose important game events through accessible UI cues in addition to visual stage changes.

#### Scenario: Key event announcement
- **WHEN** the current player changes, a round starts, or a tango result lands
- **THEN** the system MUST expose the event through a live region or equivalent assistive announcement

#### Scenario: Validation error shown
- **WHEN** the player attempts an invalid setup action
- **THEN** the system MUST expose the validation message with alert semantics

### Requirement: Reduced-motion awareness
The system SHALL reduce non-essential motion when the user expresses a reduced-motion preference.

#### Scenario: Reduced motion is preferred
- **WHEN** the environment reports `prefers-reduced-motion: reduce`
- **THEN** the system MUST suppress or soften non-essential stage motion without breaking gameplay clarity
