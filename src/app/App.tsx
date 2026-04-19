import { InsightPanel } from '../ui/components/InsightPanel'
import { PlayerRail } from '../ui/components/PlayerRail'
import { SessionStage } from '../ui/components/SessionStage'
import { useGameSession } from '../features/session/useGameSession'
import { selectPlayerById } from '../domains/game/selectors'

function buildAnnouncement(
  session: ReturnType<typeof useGameSession>,
  eliminatedPlayerName: string | null,
  winningPlayerName: string | null,
) {
  const { game, currentPlayer, readyStarter } = session

  if (game.validationError) {
    return game.validationError
  }

  if (game.phase === 'ready' && game.readyRound) {
    return game.readyRound.resumedFromInterruption
      ? `Round ${game.readyRound.index} reset after an interruption. ${readyStarter?.name ?? 'The next player'} starts again.`
      : `Round ${game.readyRound.index} ready. ${readyStarter?.name ?? 'The next player'} starts with the device.`
  }

  if (game.phase === 'playing' && game.round) {
    return `Round ${game.round.index} live. ${currentPlayer?.name ?? 'A player'} currently holds the device.`
  }

  if (game.phase === 'round-result' && game.lastResult) {
    return game.lastResult.isSessionComplete
      ? `${eliminatedPlayerName ?? 'A player'} is out. ${winningPlayerName ?? 'The winner'} wins the session.`
      : `${eliminatedPlayerName ?? 'A player'} is out. ${game.lastResult.survivingPlayerIds.length} players remain.`
  }

  if (game.phase === 'session-summary') {
    return winningPlayerName
      ? `Session complete. ${winningPlayerName} finishes in first place.`
      : 'Session complete. Review the summary.'
  }

  return game.message
}

export function App() {
  const session = useGameSession()
  const { game, appMode } = session

  const eliminatedPlayer = selectPlayerById(
    game,
    game.lastResult?.eliminatedPlayerId ?? null,
  )
  const winningPlayer = selectPlayerById(game, game.lastResult?.winnerId ?? null)
  const announcement = buildAnnouncement(
    session,
    eliminatedPlayer?.name ?? null,
    winningPlayer?.name ?? null,
  )

  return (
    <div className="app-shell">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <header className="masthead">
        <div>
          <p className="eyebrow">Portfolio game</p>
          <p className="brand">Tingo Tingo Tango</p>
        </div>
        <div className="masthead__controls">
          <div className="mode-toggle" role="group" aria-label="Interface mode">
            <button
              type="button"
              className="mode-toggle__button"
              data-active={appMode === 'play'}
              aria-pressed={appMode === 'play'}
              onClick={() => session.setAppMode('play')}
            >
              Play mode
            </button>
            <button
              type="button"
              className="mode-toggle__button"
              data-active={appMode === 'portfolio'}
              aria-pressed={appMode === 'portfolio'}
              onClick={() => session.setAppMode('portfolio')}
            >
              Portfolio mode
            </button>
          </div>
          <label>
            <input
              type="checkbox"
              checked={game.preferences.audioEnabled}
              onChange={(event) =>
                session.togglePreference('audioEnabled', event.target.checked)
              }
            />
            Audio
          </label>
          <label>
            <input
              type="checkbox"
              checked={game.preferences.hapticsEnabled}
              onChange={(event) =>
                session.togglePreference('hapticsEnabled', event.target.checked)
              }
            />
            Haptics
          </label>
          <label>
            <input
              type="checkbox"
              checked={game.preferences.immersiveMode}
              onChange={(event) => void session.toggleImmersive(event.target.checked)}
            />
            Immersive
          </label>
          {appMode === 'portfolio' ? (
            <label>
              <input
                type="checkbox"
                checked={game.preferences.debugEnabled}
                onChange={(event) =>
                  session.togglePreference('debugEnabled', event.target.checked)
                }
              />
              Raw randomness
            </label>
          ) : null}
        </div>
      </header>

      <main
        className={`workspace${appMode === 'portfolio' ? ' workspace--portfolio' : ''}`}
      >
        <PlayerRail
          players={game.players}
          activePlayerId={game.round?.activePlayerId ?? game.readyRound?.starterPlayerId ?? null}
        />

        <SessionStage
          game={game}
          currentPlayer={session.currentPlayer}
          readyStarter={session.readyStarter}
          eliminatedPlayer={eliminatedPlayer}
          winningPlayer={winningPlayer}
          canPass={session.canPass}
          playbackController={session.playback}
          setPlayerName={session.setPlayerName}
          addPlayer={session.addPlayer}
          removePlayer={session.removePlayer}
          beginSession={session.beginSession}
          startRound={session.startRound}
          passToken={session.passToken}
          acknowledgeResult={session.acknowledgeResult}
          resetSession={session.resetSession}
        />

        {appMode === 'portfolio' ? (
          <InsightPanel game={game} capabilities={session.capabilities} />
        ) : null}
      </main>

      <footer className="footer-note">
        <p>
          {session.sessionMetrics.totalPlayers} players configured.{' '}
          {session.sessionMetrics.roundsCompleted} rounds completed.
        </p>
        <p>{game.message}</p>
      </footer>
    </div>
  )
}
