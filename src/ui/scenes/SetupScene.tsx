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
      <p className="eyebrow">One-device local session</p>
      <h1>Tingo Tingo Tango</h1>
      <p className="scene__lede">
        Configure the circle, keep one hand on the device, and let the browser build the
        tension for you.
      </p>

      <div className="setup-list">
        {players.map((player) => (
          <label key={player.id} className="setup-list__row">
            <span>Player</span>
            <input
              value={player.name}
              onChange={(event) => onNameChange(player.id, event.target.value)}
              placeholder="Player name"
            />
            <button type="button" onClick={() => onRemovePlayer(player.id)}>
              Remove
            </button>
          </label>
        ))}
      </div>

      <div className="scene__actions">
        <button type="button" className="button button--ghost" onClick={onAddPlayer}>
          Add player
        </button>
        <button type="button" className="button" onClick={onStart}>
          Build session
        </button>
      </div>

      {validationError ? <p className="scene__error">{validationError}</p> : null}
    </div>
  )
}
