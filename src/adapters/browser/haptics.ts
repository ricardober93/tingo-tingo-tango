interface HapticsNavigatorLike {
  vibrate?: (pattern: number | number[]) => boolean
}

export function createHapticsAdapter(
  navigatorLike: HapticsNavigatorLike | undefined =
    typeof navigator !== 'undefined'
      ? (navigator as HapticsNavigatorLike)
      : undefined,
) {
  return {
    supported: Boolean(navigatorLike?.vibrate),
    vibrate(pattern: number | number[]) {
      return navigatorLike?.vibrate?.(pattern) ?? false
    },
  }
}
