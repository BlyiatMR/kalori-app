import type { FoodEntryItem, OfflineEntryDraft } from '~~/shared/types/kalori'

const STORAGE_KEY = 'kalori_offline_queue_v1'

export function useOfflineQueue() {
  const isOnline = useState<boolean>('kalori-online', () => true)
  const queue = useState<OfflineEntryDraft[]>('kalori-offline-queue', () => [])
  const syncing = useState<boolean>('kalori-offline-syncing', () => false)

  function loadQueue() {
    if (!import.meta.client) return
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as OfflineEntryDraft[]
        if (Array.isArray(parsed)) {
          queue.value = parsed
        }
      }
    } catch {
      queue.value = []
    }
  }

  function persistQueue() {
    if (!import.meta.client) return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(queue.value))
  }

  function enqueueDraft(draft: Omit<OfflineEntryDraft, 'localId' | 'createdAt'>): OfflineEntryDraft {
    const item: OfflineEntryDraft = {
      ...draft,
      localId: `offline-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    }
    queue.value = [...queue.value, item]
    persistQueue()
    return item
  }

  async function syncQueue(): Promise<number> {
    if (!import.meta.client || syncing.value || !navigator.onLine || queue.value.length === 0) {
      return 0
    }
    syncing.value = true
    let syncedCount = 0
    const remaining: OfflineEntryDraft[] = []

    for (const draft of queue.value) {
      try {
        await $fetch<{ entry: FoodEntryItem }>('/api/entries', {
          method: 'POST',
          body: {
            foodId: draft.foodId,
            nama: draft.nama,
            kategori: draft.kategori,
            kalori: draft.kalori,
            porsi: draft.porsi,
            jenisMakan: draft.jenisMakan,
            tanggal: draft.tanggal,
            waktu: draft.waktu,
            gulaG: draft.gulaG,
            proteinG: draft.proteinG,
            karboG: draft.karboG,
            lemakG: draft.lemakG,
          },
        })
        syncedCount += 1
      } catch {
        remaining.push(draft)
      }
    }

    queue.value = remaining
    persistQueue()
    syncing.value = false
    return syncedCount
  }

  return {
    isOnline,
    queue,
    syncing,
    loadQueue,
    enqueueDraft,
    syncQueue,
  }
}
