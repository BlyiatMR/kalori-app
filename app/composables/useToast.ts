export interface ToastItem {
  id: number
  message: string
  type: 'success' | 'error' | 'info'
  undoLabel?: string
  onUndo?: () => Promise<void> | void
}

let toastCounter = 0

export function useToast() {
  const toasts = useState<ToastItem[]>('kalori-toasts', () => [])

  function dismissToast(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function showToast(options: Omit<ToastItem, 'id'> & { durationMs?: number }) {
    toastCounter += 1
    const id = toastCounter
    const duration = options.durationMs ?? (options.onUndo ? 6000 : 3500)

    toasts.value = [
      ...toasts.value.slice(-2),
      {
        id,
        message: options.message,
        type: options.type,
        undoLabel: options.undoLabel,
        onUndo: options.onUndo,
      },
    ]

    if (import.meta.client) {
      window.setTimeout(() => {
        dismissToast(id)
      }, duration)
    }
    return id
  }

  return {
    toasts,
    showToast,
    dismissToast,
  }
}

