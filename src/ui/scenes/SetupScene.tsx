import type { Player } from '../../domains/game/types'

interface SetupSceneProps {
  players: Player[]
  validationError: string | null
  onNameChange: (playerId: string, name: string) => void
  onAddPlayer: () => void
  onRemovePlayer: (playerId: string) => void
  onStart: () => void
}

export function SetupScene({
  players,
  validationError,
  onNameChange,
  onAddPlayer,
  onRemovePlayer,
  onStart,
}: SetupSceneProps) {
  return (
    <div className="scene scene--setup">
      <p className="eyebrow">One-device local game</p>
      <h1>Tingo Tingo Tango</h1>
      <p className="scene__lede">
        Build the circle, keep one hand on the device, and let the hidden countdown do
        the rest.
      </p>

      <div className="setup-list">
        {players.map((player, index) => (
          <label key={player.id} className="setup-list__row">
            <span>{`Player ${index + 1}`}</span>
            <input
              value={player.name}
              onChange={(event) => onNameChange(player.id, event.target.value)}
              placeholder="Player name"
              aria-label={`Player ${index + 1} name`}
            />
            <button type="button" onClick={() => onRemovePlayer(player.id)}>
              Remove player
            </button>
          </label>
        ))}
      </div>

      <div className="scene__actions">
        <button type="button" className="button button--ghost" onClick={onAddPlayer}>
          Add player
        </button>
        <button type="button" className="button" onClick={onStart}>
          Start session
        </button>
      </div>

      {validationError ? (
        <p className="scene__error" role="alert">
          {validationError}
        </p>
      ) : null}
    </div>
  )
}
