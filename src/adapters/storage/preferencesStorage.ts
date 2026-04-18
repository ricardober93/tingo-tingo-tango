import { PREFERENCE_STORAGE_KEY } from '../../domains/game/constants'
import type { Preferences } from '../../domains/game/types'

interface StorageLike {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

export function loadPreferences(
  storage: StorageLike | undefined =
    typeof localStorage !== 'undefined' ? localStorage : undefined,
) {
  try {
    const rawValue = storage?.getItem(PREFERENCE_STORAGE_KEY)
    return rawValue ? (JSON.parse(rawValue) as Partial<Preferences>) : null
  } catch {
    return null
  }
}

export function savePreferences(
  preferences: Preferences,
  storage: StorageLike | undefined =
    typeof localStorage !== 'undefined' ? localStorage : undefined,
) {
  try {
    storage?.setItem(PREFERENCE_STORAGE_KEY, JSON.stringify(preferences))
  } catch {
    return false
  }

  return true
}
