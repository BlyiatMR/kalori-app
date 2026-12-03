<script setup lang="ts">
import type { FoodEntryItem } from '~~/shared/types/kalori'
import { formatNumberId, MEAL_LABELS, type MealTypeKey } from '~~/shared/utils/calories'
import { addDays, formatDateLabelId } from '~~/shared/utils/dates'

const { dataVersion, bumpDataVersion, openAddFoodModal, openEditFoodModal, getTodayForUser } =
  useKaloriState()
const { showToast } = useToast()

const today = getTodayForUser()
const filterQ = ref('')
const filterMeal = ref<string>('')
const filterFrom = ref(addDays(today, -14))
const filterTo = ref(today)

const importModalOpen = ref(false)
const csvText = ref('')
const importing = ref(false)
const importError = ref('')

const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined

const { data: entriesRes, pending, refresh } = await useAsyncData(
  'riwayat-entries',
  () =>
    $fetch<{ entries: FoodEntryItem[] }>('/api/entries', {
      headers,
      query: {
        from: filterFrom.value || undefined,
        to: filterTo.value || undefined,
        q: filterQ.value.trim() || undefined,
        meal: filterMeal.value || undefined,
      },
    }),
  { watch: [filterQ, filterMeal, filterFrom, filterTo, dataVersion] },
)

const groupedByDate = computed(() => {
  const map = new Map<string, FoodEntryItem[]>()
  for (const item of entriesRes.value?.entries ?? []) {
    const arr = map.get(item.tanggal) ?? []
    arr.push(item)
    map.set(item.tanggal, arr)
  }
  return Array.from(map.entries()).map(([tanggal, items]) => ({
    tanggal,
    label: formatDateLabelId(tanggal),
    items,
    total: items.reduce((s, e) => s + e.kalori, 0),
  }))
})

async function handleDelete(entry: FoodEntryItem) {
  try {
    await $fetch(`/api/entries/${entry.id}`, { method: 'DELETE' })
    bumpDataVersion()
    showToast({
      message: 'Entri dihapus.',
      type: 'info',
      undoLabel: 'Urungkan',
      onUndo: async () => {
        await $fetch('/api/entries', {
          method: 'POST',
          body: {
            foodId: entry.foodId,
            nama: entry.nama,
            kategori: entry.kategori,
            kalori: entry.kalori,
            porsi: entry.porsi,
            jenisMakan: entry.jenisMakan,
            tanggal: entry.tanggal,
            waktu: entry.waktu,
            gulaG: entry.gulaG,
            proteinG: entry.proteinG,
            karboG: entry.karboG,
            lemakG: entry.lemakG,
          },
        })
        bumpDataVersion()
        showToast({ message: 'Entri dikembalikan.', type: 'success' })
      },
    })
  } catch {
    showToast({ message: 'Gagal menghapus entri.', type: 'error' })
  }
}

function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    csvText.value = typeof reader.result === 'string' ? reader.result : ''
  }
  reader.readAsText(file, 'utf-8')
}

async function handleImportCsv() {
  importError.value = ''
  if (!csvText.value.trim()) {
    importError.value = 'Pilih file CSV atau tempel isi CSV terlebih dahulu.'
    return
  }
  importing.value = true
  try {
    const res = await $fetch<{ importedCount: number; errorCount: number }>('/api/import', {
      method: 'POST',
      body: { csv: csvText.value },
    })
    importModalOpen.value = false
    csvText.value = ''
    bumpDataVersion()
    showToast({
      message: `${res.importedCount} baris berhasil diimpor.`,
      type: 'success',
    })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    importError.value = fetchErr?.data?.message || 'Gagal mengimpor CSV.'
  } finally {
    importing.value = false
  }
}

const mealOptions = Object.entries(MEAL_LABELS) as Array<[MealTypeKey, string]>
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-ink tracking-tight">Riwayat</h1>
        <p class="text-sm text-ink-muted mt-0.5">
          Cari, saring, ekspor, atau impor catatan makanan Anda.
        </p>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <a
          href="/api/export.csv"
          download="kalori-riwayat.csv"
          class="px-3.5 py-2 rounded-control border border-line bg-surface text-xs font-medium text-ink hover:bg-surface-soft transition-colors inline-flex items-center gap-1.5"
        >
          <Icon name="lucide:download" class="w-4 h-4" aria-hidden="true" />
          <span>Ekspor CSV</span>
        </a>

        <button
          type="button"
          class="px-3.5 py-2 rounded-control border border-line bg-surface text-xs font-medium text-ink hover:bg-surface-soft transition-colors inline-flex items-center gap-1.5"
          @click="importModalOpen = true"
        >
          <Icon name="lucide:upload" class="w-4 h-4" aria-hidden="true" />
          <span>Impor CSV</span>
        </button>

        <button
          type="button"
          class="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-pill bg-hero text-white text-xs font-semibold"
          @click="openAddFoodModal()"
        >
          <Icon name="lucide:plus" class="w-4 h-4" aria-hidden="true" />
          <span>Tambah makanan</span>
        </button>
      </div>
    </header>

    <section class="bg-surface rounded-card p-4 border border-line/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <div>
        <label for="hist-search" class="block text-xs font-medium text-ink-muted mb-1">
          Cari makanan
        </label>
        <input
          id="hist-search"
          v-model="filterQ"
          type="search"
          placeholder="Contoh: nasi, ayam..."
          class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
        />
      </div>

      <div>
        <label for="hist-meal" class="block text-xs font-medium text-ink-muted mb-1">
          Waktu makan
        </label>
        <select
          id="hist-meal"
          v-model="filterMeal"
          class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
        >
          <option value="">Semua waktu makan</option>
          <option v-for="[k, label] in mealOptions" :key="k" :value="k">{{ label }}</option>
        </select>
      </div>

      <div>
        <label for="hist-from" class="block text-xs font-medium text-ink-muted mb-1">
          Dari tanggal
        </label>
        <input
          id="hist-from"
          v-model="filterFrom"
          type="date"
          class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
        />
      </div>

      <div>
        <label for="hist-to" class="block text-xs font-medium text-ink-muted mb-1">
          Sampai tanggal
        </label>
        <input
          id="hist-to"
          v-model="filterTo"
          type="date"
          class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
        />
      </div>
    </section>

    <div v-if="pending && !entriesRes" class="space-y-3">
      <div v-for="n in 3" :key="n" class="h-24 rounded-card bg-surface animate-pulse" />
    </div>

    <div
      v-else-if="groupedByDate.length === 0"
      class="bg-surface rounded-card p-8 text-center border border-line/60"
    >
      <p class="text-sm text-ink-muted">
        Tidak ada catatan yang cocok dengan filter saat ini.
      </p>
      <button
        type="button"
        class="mt-3 px-4 py-2 rounded-pill border border-line text-xs font-medium text-ink hover:bg-canvas"
        @click="
          () => {
            filterQ = ''
            filterMeal = ''
            refresh()
          }
        "
      >
        Setel ulang pencarian
      </button>
    </div>

    <div v-else class="space-y-4">
      <section
        v-for="group in groupedByDate"
        :key="group.tanggal"
        class="bg-surface rounded-card p-4 sm:p-5 border border-line/60"
      >
        <div class="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-line/70">
          <h2 class="text-sm font-bold text-ink">{{ group.label }}</h2>
          <span class="text-sm font-semibold text-ink tabular-nums">
            {{ formatNumberId(group.total) }} kkal
          </span>
        </div>

        <ul class="divide-y divide-line/50">
          <EntryRow
            v-for="entry in group.items"
            :key="entry.id"
            :entry="entry"
            @edit="openEditFoodModal"
            @remove="handleDelete"
          />
        </ul>
      </section>
    </div>

    <Teleport to="body">
      <Transition name="panel">
        <div
          v-if="importModalOpen"
          class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Impor riwayat CSV"
          @click.self="importModalOpen = false"
        >
          <div class="panel-sheet w-full sm:max-w-lg bg-surface text-ink rounded-t-card sm:rounded-card p-6 border border-line space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-bold text-ink">Impor catatan dari CSV</h2>
              <button
                type="button"
                class="p-1.5 rounded-control text-ink-muted hover:text-ink"
                aria-label="Tutup dialog impor"
                @click="importModalOpen = false"
              >
                <Icon name="lucide:x" class="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p class="text-xs text-ink-muted leading-relaxed">
              Kolom wajib: <code class="px-1 py-0.5 rounded bg-canvas">tanggal</code> (YYYY-MM-DD),
              <code class="px-1 py-0.5 rounded bg-canvas">nama</code>, dan
              <code class="px-1 py-0.5 rounded bg-canvas">kalori</code>. Kolom opsional:
              waktu, jenis_makan, porsi, protein_g, karbo_g, lemak_g.
            </p>

            <div>
              <label for="csv-file-input" class="block text-xs font-medium text-ink mb-1">
                Pilih file .csv
              </label>
              <input
                id="csv-file-input"
                type="file"
                accept=".csv,text/csv"
                class="text-xs text-ink-muted"
                @change="handleFileSelect"
              />
            </div>

            <div>
              <label for="csv-text-input" class="block text-xs font-medium text-ink mb-1">
                Atau tempel isi CSV
              </label>
              <textarea
                id="csv-text-input"
                v-model="csvText"
                rows="5"
                placeholder="tanggal,waktu,jenis_makan,nama,porsi,kalori&#10;2026-12-03,07:30,sarapan,Nasi uduk,1,360"
                class="w-full rounded-control border border-line bg-canvas p-3 text-xs text-ink"
              />
            </div>

            <p v-if="importError" role="alert" class="text-xs text-danger font-medium">
              {{ importError }}
            </p>

            <div class="flex justify-end gap-2">
              <button
                type="button"
                class="px-4 py-2 rounded-pill text-xs font-medium text-ink-muted hover:bg-canvas"
                @click="importModalOpen = false"
              >
                Batal
              </button>
              <button
                type="button"
                :disabled="importing"
                class="px-5 py-2 rounded-pill bg-hero text-white text-xs font-semibold disabled:opacity-60"
                @click="handleImportCsv"
              >
                {{ importing ? 'Mengimpor...' : 'Impor sekarang' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

