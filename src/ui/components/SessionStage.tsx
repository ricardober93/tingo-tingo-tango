import { useSessionPlayback } from '../../features/session/useSessionPlayback'
import type {
  GameState,
  Player,
} from '../../domains/game/types'
import type { SessionPlaybackController } from '../../features/session/useGameSession'
import { StageFrame } from './StageFrame'
import { PlayScene } from '../scenes/PlayScene'
import { ReadyScene } from '../scenes/ReadyScene'
import { RoundResultScene } from '../scenes/RoundResultScene'
import { SessionSummaryScene } from '../scenes/SessionSummaryScene'
import { SetupScene } from '../scenes/SetupScene'

interface SessionStageProps {
  game: GameState
  currentPlayer: Player | null
  readyStarter: Player | null
  eliminatedPlayer: Player | null
  winningPlayer: Player | null
  canPass: boolean
  playbackController: SessionPlaybackController
  setPlayerName: (playerId: string, name: string) => void
  addPlayer: () => void
  removePlayer: (playerId: string) => void
  beginSession: () => void
  startRound: () => Promise<void>
  passToken: () => void
  acknowledgeResult: () => void
  resetSession: () => void
}

export function SessionStage({
  game,
  currentPlayer,
  readyStarter,
  eliminatedPlayer,
  winningPlayer,
  canPass,
  playbackController,
  setPlayerName,
  addPlayer,
  removePlayer,
  beginSession,
  startRound,
  passToken,
  acknowledgeResult,
  resetSession,
}: SessionStageProps) {
  const playback = useSessionPlayback({
    phase: game.phase,
    round: game.round,
    controller: playbackController,
  })

  return (
    <StageFrame
      phase={game.phase}
      passCount={game.round?.passCount ?? 0}
      resultRoundIndex={game.lastResult?.roundIndex ?? 0}
      tension={playback.tension}
      audioLevel={playback.audioLevel}
    >
      {game.phase === 'setup' ? (
        <SetupScene
          players={game.players}
          validationError={game.validationError}
          onNameChange={setPlayerName}
          onAddPlayer={addPlayer}
          onRemovePlayer={removePlayer}
          onStart={beginSession}
        />
      ) : null}

      {game.phase === 'ready' && game.readyRound ? (
        <ReadyScene
          roundIndex={game.readyRound.index}
          starter={readyStarter}
          resumedFromInterruption={game.readyRound.resumedFromInterruption}
          onStartRound={() => void startRound()}
        />
      ) : null}

      {game.phase === 'playing' && game.round ? (
        <PlayScene
          roundIndex={game.round.index}
          currentPlayer={currentPlayer}
          passCount={game.round.passCount}
          progressPercent={playback.progressPercent}
          canPass={canPass}
          onPass={passToken}
        />
      ) : null}

      {game.phase === 'round-result' && game.lastResult ? (
        <RoundResultScene
          result={game.lastResult}
          eliminatedPlayer={eliminatedPlayer}
          winner={winningPlayer}
          onContinue={acknowledgeResult}
        />
      ) : null}

      {game.phase === 'session-summary' && game.summary ? (
        <SessionSummaryScene
          summary={game.summary}
          onRestart={resetSession}
        />
      ) : null}
    </StageFrame>
  )
}
