import { InsightPanel } from '../ui/components/InsightPanel'
import { PlayerRail } from '../ui/components/PlayerRail'
import { StageFrame } from '../ui/components/StageFrame'
import { ReadyScene } from '../ui/scenes/ReadyScene'
import { RoundResultScene } from '../ui/scenes/RoundResultScene'
import { SessionSummaryScene } from '../ui/scenes/SessionSummaryScene'
import { SetupScene } from '../ui/scenes/SetupScene'
import { PlayScene } from '../ui/scenes/PlayScene'
import { useGameSession } from '../features/session/useGameSession'
import { selectPlayerById } from '../domains/game/selectors'

export function App() {
  const session = useGameSession()
  const { game } = session

  const eliminatedPlayer = selectPlayerById(
    game,
    game.lastResult?.eliminatedPlayerId ?? null,
  )
  const winningPlayer = selectPlayerById(game, game.lastResult?.winnerId ?? null)

  return (
    <div className="app-shell">
      <header className="masthead">
        <div>
          <p className="eyebrow">Portfolio build</p>
          <p className="brand">Tingo Tingo Tango</p>
        </div>
        <div className="masthead__controls">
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
              checked={game.preferences.debugEnabled}
              onChange={(event) =>
                session.togglePreference('debugEnabled', event.target.checked)
              }
            />
            Debug
          </label>
          <label>
            <input
              type="checkbox"
              checked={game.preferences.immersiveMode}
              onChange={(event) => void session.toggleImmersive(event.target.checked)}
            />
            Immersive
          </label>
        </div>
      </header>

      <main className="workspace">
        <PlayerRail
          players={game.players}
          activePlayerId={game.round?.activePlayerId ?? game.readyRound?.starterPlayerId ?? null}
        />

        <StageFrame
          phase={game.phase}
          passCount={game.round?.passCount ?? 0}
          resultRoundIndex={game.lastResult?.roundIndex ?? 0}
          tension={session.tension}
          audioLevel={session.audioLevel}
        >
          {game.phase === 'setup' ? (
            <SetupScene
              players={game.players}
              validationError={game.validationError}
              onNameChange={session.setPlayerName}
              onAddPlayer={session.addPlayer}
              onRemovePlayer={session.removePlayer}
              onStart={session.beginSession}
            />
          ) : null}

          {game.phase === 'ready' && game.readyRound ? (
            <ReadyScene
              roundIndex={game.readyRound.index}
              starter={session.readyStarter}
              resumedFromInterruption={game.readyRound.resumedFromInterruption}
              onStartRound={() => void session.startRound()}
            />
          ) : null}

          {game.phase === 'playing' && game.round ? (
            <PlayScene
              roundIndex={game.round.index}
              currentPlayer={session.currentPlayer}
              passCount={game.round.passCount}
              progressPercent={session.progressPercent}
              onPass={session.passToken}
            />
          ) : null}

          {game.phase === 'round-result' && game.lastResult ? (
            <RoundResultScene
              result={game.lastResult}
              eliminatedPlayer={eliminatedPlayer}
              winner={winningPlayer}
              onContinue={session.acknowledgeResult}
            />
          ) : null}

          {game.phase === 'session-summary' && game.summary ? (
            <SessionSummaryScene
              summary={game.summary}
              onRestart={session.resetSession}
            />
          ) : null}
        </StageFrame>

        <InsightPanel game={game} capabilities={session.capabilities} />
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
