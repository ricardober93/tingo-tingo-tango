import type { GameState, Player, SummaryRow } from './types'

export function selectActivePlayers(state: GameState): Player[] {
  return state.players.filter((player) => !player.eliminated)
}

export function selectEliminatedPlayers(state: GameState): Player[] {
  return state.players.filter((player) => player.eliminated)
}

export function selectPlayerById(state: GameState, playerId: string | null) {
  return state.players.find((player) => player.id === playerId) ?? null
}

export function selectCurrentPlayer(state: GameState) {
  return selectPlayerById(state, state.round?.activePlayerId ?? null)
}

export function selectReadyStarter(state: GameState) {
  return selectPlayerById(state, state.readyRound?.starterPlayerId ?? null)
}

export function selectRoundTension(state: GameState, now: number): number {
  if (state.phase !== 'playing' || !state.round) {
    return 0
  }

  const elapsed = now - state.round.startedAt
  const ratio = elapsed / state.round.randomness.durationMs
  return Math.max(0, Math.min(1, ratio))
}

export function selectCanStartRound(state: GameState): boolean {
  return state.phase === 'ready' && Boolean(state.readyRound)
}

export function selectCanPass(state: GameState): boolean {
  return state.phase === 'playing' && Boolean(state.round)
}

export function selectLeaderboard(state: GameState): SummaryRow[] {
  return [...state.players]
    .sort((left, right) => {
      if (left.eliminatedAtRound === null && right.eliminatedAtRound === null) {
        return right.stats.passes - left.stats.passes
      }

      if (left.eliminatedAtRound === null) {
        return -1
      }

      if (right.eliminatedAtRound === null) {
        return 1
      }

      if (left.eliminatedAtRound !== right.eliminatedAtRound) {
        return right.eliminatedAtRound - left.eliminatedAtRound
      }

      return right.stats.passes - left.stats.passes
    })
    .map((player, index) => ({
      playerId: player.id,
      name: player.name,
      place: index + 1,
      passes: player.stats.passes,
    }))
}

export function selectSessionMetrics(state: GameState) {
  const activePlayers = selectActivePlayers(state)

  return {
    totalPlayers: state.players.length,
    activePlayers: activePlayers.length,
    roundsCompleted: state.lastResult?.roundIndex ?? 0,
    interruptions: state.interruptionCount,
  }
}

export function selectNextLivingPlayerId(players: Player[], currentPlayerId: string) {
  const activePlayers = players.filter((player) => !player.eliminated)
  const currentIndex = activePlayers.findIndex(
    (player) => player.id === currentPlayerId,
  )

  if (currentIndex === -1 || activePlayers.length === 0) {
    return activePlayers[0]?.id ?? null
  }

  return activePlayers[(currentIndex + 1) % activePlayers.length]?.id ?? null
}
