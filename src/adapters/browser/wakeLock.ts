interface WakeLockSentinelLike {
  released: boolean
  release: () => Promise<void>
}

interface WakeLockNavigatorLike {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>
  }
}

export function createWakeLockAdapter(
  navigatorLike: WakeLockNavigatorLike | undefined =
    typeof navigator !== 'undefined'
      ? (navigator as WakeLockNavigatorLike)
      : undefined,
) {
  let sentinel: WakeLockSentinelLike | null = null

  return {
    supported: Boolean(navigatorLike?.wakeLock?.request),
    async request() {
      if (!navigatorLike?.wakeLock?.request) {
        return false
      }

      sentinel = await navigatorLike.wakeLock.request('screen')
      return !sentinel.released
    },
    async release() {
      await sentinel?.release()
      sentinel = null
    },
    isActive() {
      return Boolean(sentinel && !sentinel.released)
    },
  }
}
