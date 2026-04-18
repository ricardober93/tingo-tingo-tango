interface FullscreenDocumentLike {
  fullscreenEnabled?: boolean
  fullscreenElement?: Element | null
  documentElement?: {
    requestFullscreen?: () => Promise<void>
  }
  exitFullscreen?: () => Promise<void>
}

export function createFullscreenAdapter(
  documentLike: FullscreenDocumentLike | undefined =
    typeof document !== 'undefined' ? document : undefined,
) {
  return {
    supported: Boolean(documentLike?.documentElement?.requestFullscreen),
    async enter() {
      await documentLike?.documentElement?.requestFullscreen?.()
      return Boolean(documentLike?.fullscreenElement)
    },
    async exit() {
      await documentLike?.exitFullscreen?.()
      return !documentLike?.fullscreenElement
    },
    isActive() {
      return Boolean(documentLike?.fullscreenElement)
    },
  }
}
