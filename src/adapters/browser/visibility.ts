interface VisibilityDocumentLike {
  hidden?: boolean
  addEventListener?: (
    type: 'visibilitychange',
    listener: () => void,
  ) => void
  removeEventListener?: (
    type: 'visibilitychange',
    listener: () => void,
  ) => void
}

export function createVisibilityAdapter(
  documentLike: VisibilityDocumentLike | undefined =
    typeof document !== 'undefined' ? document : undefined,
) {
  return {
    supported:
      Boolean(documentLike?.addEventListener) &&
      Boolean(documentLike?.removeEventListener),
    isHidden: () => Boolean(documentLike?.hidden),
    onVisibilityChange(callback: (hidden: boolean) => void) {
      if (!documentLike?.addEventListener || !documentLike.removeEventListener) {
        return () => undefined
      }

      const listener = () => callback(Boolean(documentLike.hidden))
      documentLike.addEventListener('visibilitychange', listener)
      return () => documentLike.removeEventListener?.('visibilitychange', listener)
    },
  }
}
