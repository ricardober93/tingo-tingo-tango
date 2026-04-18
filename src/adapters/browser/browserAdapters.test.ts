import { describe, expect, it, vi } from 'vitest'
import { createFullscreenAdapter } from './fullscreen'
import { createHapticsAdapter } from './haptics'
import { createVisibilityAdapter } from './visibility'
import { createWakeLockAdapter } from './wakeLock'

describe('browser adapters', () => {
  it('reports visibility support and fires callbacks', () => {
    let listener: (() => void) | undefined
    const adapter = createVisibilityAdapter({
      hidden: false,
      addEventListener(_type, nextListener) {
        listener = nextListener
      },
      removeEventListener() {},
    })
    const callback = vi.fn()
    const unsubscribe = adapter.onVisibilityChange(callback)

    listener?.()
    unsubscribe()

    expect(adapter.supported).toBe(true)
    expect(callback).toHaveBeenCalledWith(false)
  })

  it('returns unsupported adapters when APIs are absent', async () => {
    expect(createWakeLockAdapter(undefined).supported).toBe(false)
    expect(createFullscreenAdapter(undefined).supported).toBe(false)
    expect(createHapticsAdapter(undefined).supported).toBe(false)
  })
})
