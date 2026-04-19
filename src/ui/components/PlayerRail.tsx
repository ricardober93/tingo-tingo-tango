import type { Player } from '../../domains/game/types'

interface PlayerRailProps {
  players: Player[]
  activePlayerId: string | null
}

export function PlayerRail({ players, activePlayerId }: PlayerRailProps) {
  return (
    <ol className="player-rail" aria-label="Session players">
      {players.map((player) => (
        <li
          key={player.id}
          className="player-rail__item"
          data-active={player.id === activePlayerId}
          data-eliminated={player.eliminated}
        >
          <span className="player-rail__name">{player.name}</span>
          <span className="player-rail__meta">
            {player.eliminated ? 'Eliminated' : `${player.stats.passes} passes`}
          </span>
        </li>
      ))}
    </ol>
  )
}
