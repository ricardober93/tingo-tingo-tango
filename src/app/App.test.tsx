import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createInitialGameState } from '../domains/game/service'
import { useGameSessionStore } from '../features/session/store'
import { App } from './App'

function resetStore() {
  useGameSessionStore.setState({
    game: createInitialGameState(),
    appMode: 'play',
    capabilities: {
      audioSupported: false,
      audioReady: false,
      hapticsSupported: false,
      visibilitySupported: false,
      wakeLockSupported: false,
      wakeLockActive: false,
      fullscreenSupported: false,
      fullscreenActive: false,
      storageAvailable: false,
    },
  })
}

function findButton(container: HTMLElement, text: string) {
  return [...container.querySelectorAll('button')].find(
    (button) => button.textContent?.trim() === text,
  ) as HTMLButtonElement | undefined
}

describe('App', () => {
  let container: HTMLDivElement
  let root: ReturnType<typeof createRoot>

  beforeEach(() => {
    ;(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean })
      .IS_REACT_ACT_ENVIRONMENT = true
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: () => ({
        matches: false,
        addEventListener() {},
        removeEventListener() {},
      }),
    })
    localStorage.clear()
    resetStore()
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
    localStorage.clear()
    resetStore()
  })

  it('keeps portfolio mode opt-in and does not block gameplay flow', async () => {
    await act(async () => {
      root.render(<App />)
    })

    expect(container.querySelector('.insight-panel')).toBeNull()

    await act(async () => {
      findButton(container, 'Portfolio mode')?.click()
    })

    expect(container.querySelector('.insight-panel')).not.toBeNull()

    await act(async () => {
      findButton(container, 'Start session')?.click()
    })

    expect(container.textContent).toContain('Start hidden countdown')
  })
})
