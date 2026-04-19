import {
  SESSION_STORAGE_KEY,
  SESSION_STORAGE_VERSION,
} from '../../domains/game/constants'
import type { PersistedSessionPayload } from '../../domains/game/types'

interface StorageLike {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem?: (key: string) => void
}

export function loadPersistedSession(
  storage: StorageLike | undefined =
    typeof localStorage !== 'undefined' ? localStorage : undefined,
) {
  try {
    const rawValue = storage?.getItem(SESSION_STORAGE_KEY)
    return rawValue ? (JSON.parse(rawValue) as PersistedSessionPayload) : null
  } catch {
    return null
  }
}

export function savePersistedSession(
  payload: Omit<PersistedSessionPayload, 'version'>,
  storage: StorageLike | undefined =
    typeof localStorage !== 'undefined' ? localStorage : undefined,
) {
  try {
    storage?.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        ...payload,
        version: SESSION_STORAGE_VERSION,
      } satisfies PersistedSessionPayload),
    )
  } catch {
    return false
  }

  return true
}

export function clearPersistedSession(
  storage: StorageLike | undefined =
    typeof localStorage !== 'undefined' ? localStorage : undefined,
) {
  try {
    storage?.removeItem?.(SESSION_STORAGE_KEY)
  } catch {
    return false
  }

  return true
}
