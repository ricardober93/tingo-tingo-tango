import { formatDuration, formatSeed } from '../../lib/utils/format'
import type { GameState } from '../../domains/game/types'

interface InsightPanelProps {
  game: GameState
  capabilities: {
    audioSupported: boolean
    audioReady: boolean
    hapticsSupported: boolean
    visibilitySupported: boolean
    wakeLockSupported: boolean
    wakeLockActive: boolean
    fullscreenSupported: boolean
    fullscreenActive: boolean
    storageAvailable: boolean
  }
}

function statusLabel(value: boolean) {
  return value ? 'ready' : 'off'
}

export function InsightPanel({ game, capabilities }: InsightPanelProps) {
  return (
    <aside className="insight-panel" aria-label="Technical notes">
      <div className="insight-panel__block">
        <p className="eyebrow">Architecture</p>
        <h2>Reducer domain, zustand application state, browser adapters around it.</h2>
        <p>
          Game rules stay pure. Randomness, audio, fullscreen, wake lock, visibility, and
          persistence are adapters. React scenes only render derived state.
        </p>
      </div>

      <div className="insight-panel__block">
        <p className="eyebrow">Browser APIs</p>
        <ul className="support-list">
          <li>Web Audio: {statusLabel(capabilities.audioSupported)}</li>
          <li>Visibility: {statusLabel(capabilities.visibilitySupported)}</li>
          <li>Wake Lock: {capabilities.wakeLockActive ? 'active' : statusLabel(capabilities.wakeLockSupported)}</li>
          <li>Fullscreen: {capabilities.fullscreenActive ? 'active' : statusLabel(capabilities.fullscreenSupported)}</li>
          <li>Vibration: {statusLabel(capabilities.hapticsSupported)}</li>
          <li>Local storage: {statusLabel(capabilities.storageAvailable)}</li>
        </ul>
      </div>

      <div className="insight-panel__block">
        <p className="eyebrow">Randomness</p>
        <p>
          Each round starts from browser entropy, then runs on a deterministic PRNG stream so
          the timing model is explainable and testable.
        </p>
        <dl className="insight-panel__stats">
          <div>
            <dt>Seed</dt>
            <dd>{game.round ? formatSeed(game.round.randomness.seed) : 'Generated on round start'}</dd>
          </div>
          <div>
            <dt>Source</dt>
            <dd>{game.round ? game.round.randomness.seedSource : 'crypto preferred'}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{game.round ? formatDuration(game.round.randomness.durationMs) : 'Generated on round start'}</dd>
          </div>
        </dl>
        {game.preferences.debugEnabled && game.round ? (
          <p className="insight-panel__debug">
            Normalized sample: {game.round.randomness.normalizedSample.toFixed(3)}
          </p>
        ) : null}
      </div>
    </aside>
  )
}
