<script setup lang="ts">
import type {
  DaySummaryApiResponse,
  FoodCatalogItem,
  FoodEntryItem,
  PeriodSummaryApiResponse,
} from '~~/shared/types/kalori'
import {
  formatNumberId,
  generateDailyAdvice,
  MEAL_LABELS,
  type MealTypeKey,
} from '~~/shared/utils/calories'
import {
  addDays,
  addMonths,
  formatDateLabelId,
  formatDayMonthShort,
  formatMonthYearId,
  formatTimeInTimeZone,
} from '~~/shared/utils/dates'

const { user } = useAuthUser()
const {
  activeTimeZone,
  selectedDate,
  dataVersion,
  latestTip,
  bumpDataVersion,
  openAddFoodModal,
  openEditFoodModal,
  getTodayForUser,
} = useKaloriState()
const { showToast } = useToast()

const chartMode = ref<'week' | 'month'>('week')
const copyMenuOpen = ref(false)
const copying = ref(false)
const quickAddingId = ref<number | null>(null)
const hasAnimatedEntrance = useState<boolean>('kalori-dash-entered', () => false)
const useEntranceClass = ref(!hasAnimatedEntrance.value)

onMounted(() => {
  hasAnimatedEntrance.value = true
})

const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined

const {
  data: dashBundle,
  pending: loadingDash,
  error: summaryError,
  refresh: refreshDash,
} = await useAsyncData(
  'dash-bundle',
  async () => {
    const [daySummary, entriesRes, periodSummary, foodsRes] = await Promise.all([
      $fetch<DaySummaryApiResponse>('/api/summary', {
        headers,
        query: { range: 'day', date: selectedDate.value },
      }),
      $fetch<{ entries: FoodEntryItem[] }>('/api/entries', {
        headers,
        query: { date: selectedDate.value },
      }),
      $fetch<PeriodSummaryApiResponse>('/api/summary', {
        headers,
        query: { range: chartMode.value, date: selectedDate.value },
      }),
      $fetch<{ foods: FoodCatalogItem[] }>('/api/foods', { headers }),
    ])
    return { daySummary, entriesRes, periodSummary, foodsRes }
  },
  { watch: [selectedDate, chartMode, dataVersion] },
)

const daySummary = computed(() => dashBundle.value?.daySummary ?? null)
const entriesRes = computed(() => dashBundle.value?.entriesRes ?? null)
const periodSummary = computed(() => dashBundle.value?.periodSummary ?? null)
const foodsRes = computed(() => dashBundle.value?.foodsRes ?? null)
const loadingSummary = loadingDash
const loadingEntries = loadingDash
const loadingPeriod = loadingDash
const refreshDaySummary = refreshDash
const refreshEntries = refreshDash
const refreshPeriod = refreshDash

const favoriteFoods = computed(() =>
  (foodsRes.value?.foods ?? []).filter((f) => f.favorit).slice(0, 8),
)

const isToday = computed(() => selectedDate.value === getTodayForUser())
const dateLabel = computed(() => formatDateLabelId(selectedDate.value))

const dailyAdvice = computed(() => {
  const ds = daySummary.value
  return generateDailyAdvice({
    totalKalori: ds?.day.totalKalori ?? 0,
    targetKalori: ds?.targetKalori ?? 2000,
    tujuan: ds?.tujuan ?? null,
    waterGelas: ds?.waterGelas ?? 0,
    targetAirGelas: ds?.targetAirGelas ?? user.value?.targetAirGelas ?? 8,
    totalGulaG: ds?.day.totalGulaG ?? 0,
    targetGulaG: ds?.targetGulaG ?? user.value?.targetGulaG ?? 50,
  })
})

const mealOrder: MealTypeKey[] = ['sarapan', 'makan_siang', 'makan_malam', 'camilan']

const groupedEntries = computed(() => {
  const list = entriesRes.value?.entries ?? []
  return mealOrder.map((meal) => {
    const items = list.filter((e) => e.jenisMakan === meal)
    const subtotal = items.reduce((acc, cur) => acc + cur.kalori, 0)
    return {
      key: meal,
      label: MEAL_LABELS[meal],
      items,
      subtotal,
    }
  })
})

function shiftDate(delta: number) {
  selectedDate.value = addDays(selectedDate.value, delta)
}

function shiftPeriod(delta: number) {
  selectedDate.value =
    chartMode.value === 'week'
      ? addDays(selectedDate.value, delta * 7)
      : addMonths(selectedDate.value, delta)
}

function jumpToToday() {
  selectedDate.value = getTodayForUser()
}

function currentMealGuess(): MealTypeKey {
  const hh = Number(formatTimeInTimeZone(new Date(), activeTimeZone.value).slice(0, 2))
  if (hh >= 4 && hh < 11) return 'sarapan'
  if (hh >= 11 && hh < 16) return 'makan_siang'
  if (hh >= 16 && hh < 21) return 'makan_malam'
  return 'camilan'
}

async function handleQuickAddFavorite(food: FoodCatalogItem) {
  quickAddingId.value = food.id
  try {
    const res = await $fetch<{ tip?: { judul: string; pesan: string } }>('/api/entries', {
      method: 'POST',
      body: {
        foodId: food.id,
        nama: food.nama,
        kategori: food.kategori ?? 'makanan',
        kalori: food.kaloriPerPorsi,
        porsi: 1,
        jenisMakan: currentMealGuess(),
        tanggal: selectedDate.value,
        waktu: formatTimeInTimeZone(new Date(), activeTimeZone.value),
        gulaG: food.gulaG,
        proteinG: food.proteinG,
        karboG: food.karboG,
        lemakG: food.lemakG,
      },
    })
    if (res.tip) {
      latestTip.value = res.tip
    }
    bumpDataVersion()
    showToast({ message: `${food.nama} ditambahkan.`, type: 'success' })
  } catch {
    showToast({ message: 'Gagal menambahkan item favorit.', type: 'error' })
  } finally {
    quickAddingId.value = null
  }
}

async function handleDeleteEntry(entry: FoodEntryItem) {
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

async function handleCopyYesterday(meal?: MealTypeKey) {
  copyMenuOpen.value = false
  copying.value = true
  const yesterday = addDays(selectedDate.value, -1)
  try {
    const res = await $fetch<{ copiedCount: number }>('/api/entries/copy-day', {
      method: 'POST',
      body: {
        fromDate: yesterday,
        toDate: selectedDate.value,
        ...(meal ? { jenisMakan: meal } : {}),
      },
    })
    bumpDataVersion()
    showToast({
      message: `${res.copiedCount} catatan disalin dari kemarin.`,
      type: 'success',
    })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    showToast({
      message: fetchErr?.data?.message || 'Tidak ada catatan kemarin untuk disalin.',
      type: 'error',
    })
  } finally {
    copying.value = false
  }
}

async function handleUpdateWater(nextGelas: number) {
  try {
    await $fetch('/api/water', {
      method: 'POST',
      body: {
        tanggal: selectedDate.value,
        gelas: nextGelas,
      },
    })
    await refreshDaySummary()
  } catch {
    showToast({ message: 'Gagal memperbarui catatan air.', type: 'error' })
  }
}

function reloadAll() {
  refreshDaySummary()
  refreshEntries()
  refreshPeriod()
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-ink tracking-tight">Dasbor</h1>
        <div class="mt-1.5 flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            class="p-1.5 rounded-control bg-surface border border-line text-ink-muted hover:text-ink transition-colors"
            aria-label="Hari sebelumnya"
            @click="shiftDate(-1)"
          >
            <Icon name="lucide:chevron-left" class="w-4 h-4" aria-hidden="true" />
          </button>

          <span class="px-3 py-1 rounded-control bg-surface border border-line text-xs sm:text-sm font-medium text-ink">
            {{ dateLabel }}
          </span>

          <button
            type="button"
            class="p-1.5 rounded-control bg-surface border border-line text-ink-muted hover:text-ink transition-colors"
            aria-label="Hari berikutnya"
            @click="shiftDate(1)"
          >
            <Icon name="lucide:chevron-right" class="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            v-if="!isToday"
            type="button"
            class="px-2.5 py-1 rounded-control text-xs font-medium text-accent-ink bg-surface-soft hover:opacity-90 transition-opacity"
            @click="jumpToToday"
          >
            Hari ini
          </button>
        </div>
      </div>

      <button
        type="button"
        class="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-pill bg-hero text-white text-sm font-semibold hover:opacity-90 transition-opacity self-start sm:self-auto"
        @click="openAddFoodModal()"
      >
        <Icon name="lucide:plus" class="w-4 h-4" aria-hidden="true" />
        <span>Catat makanan & minuman</span>
      </button>
    </header>

    <div
      v-if="latestTip"
      class="rounded-card bg-surface border border-accent/60 p-4 flex items-start justify-between gap-3"
      role="status"
    >
      <div class="flex items-start gap-3">
        <div class="w-8 h-8 rounded-control bg-surface-soft flex items-center justify-center text-accent-ink dark:text-accent shrink-0 mt-0.5">
          <Icon name="lucide:lightbulb" class="w-4 h-4" aria-hidden="true" />
        </div>
        <div>
          <p class="text-sm font-semibold text-ink">{{ latestTip.judul }}</p>
          <p class="text-xs text-ink-muted mt-0.5 leading-relaxed">{{ latestTip.pesan }}</p>
        </div>
      </div>
      <button
        type="button"
        class="p-1 rounded-control text-ink-muted hover:text-ink"
        aria-label="Tutup saran"
        @click="latestTip = null"
      >
        <Icon name="lucide:x" class="w-4 h-4" aria-hidden="true" />
      </button>
    </div>

    <div
      v-if="summaryError"
      class="bg-surface border border-danger/40 rounded-card p-5 flex items-center justify-between gap-3"
    >
      <p class="text-sm text-danger font-medium">
        Gagal memuat ringkasan kalori. Periksa koneksi lalu muat ulang.
      </p>
      <button
        type="button"
        class="px-4 py-2 rounded-pill bg-hero text-white text-xs font-semibold shrink-0"
        @click="reloadAll"
      >
        Muat ulang
      </button>
    </div>

    <template v-else>
      <div
        class="grid grid-cols-1 lg:grid-cols-12 gap-4"
        :class="useEntranceClass ? 'dash-stagger-1' : ''"
      >
        <div v-if="loadingSummary && !daySummary" class="lg:col-span-5 h-40 rounded-card bg-hero/20 animate-pulse" />
        <HeroCalorieCard
          v-else-if="daySummary"
          class="lg:col-span-5"
          :summary="daySummary.day"
          :date-label="dateLabel"
        />

        <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="bg-surface rounded-card p-5 border border-line/60 flex flex-col justify-between">
            <p class="text-sm font-medium text-ink-muted">Saran total kalori harian</p>

            <div class="mt-2 space-y-1.5">
              <p class="text-sm font-medium text-ink leading-relaxed">
                {{ dailyAdvice.ringkasanKalori }}
              </p>
              <p class="text-xs text-ink-muted tabular-nums">
                Rata-rata periode: {{ formatNumberId(periodSummary?.stats.rataRataHarian ?? 0) }} kkal/hari
              </p>
            </div>
          </div>

          <div class="bg-surface rounded-card p-5 border border-line/60 flex flex-col justify-between">
            <p class="text-sm font-medium text-ink-muted">Rentetan mencatat</p>

            <div class="mt-3">
              <p class="text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                {{ daySummary?.streak ?? 0 }}
                <span class="text-sm font-normal text-ink-muted">hari berturut-turut</span>
              </p>
              <p class="mt-1.5 text-xs text-ink-muted">
                Dihitung dari hari dengan minimal satu catatan konsumsi.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div
        class="grid grid-cols-1 lg:grid-cols-12 gap-4"
        :class="useEntranceClass ? 'dash-stagger-2' : ''"
      >
        <section class="lg:col-span-7 bg-surface rounded-card p-5 border border-line/60">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 class="text-base font-bold text-ink">
                {{ chartMode === 'week' ? 'Ringkasan mingguan' : 'Ringkasan bulanan' }}
              </h2>
              <p class="text-xs text-ink-muted mt-0.5 tabular-nums">
                <template v-if="chartMode === 'week' && periodSummary">
                  {{ formatDayMonthShort(periodSummary.start) }} - {{ formatDayMonthShort(periodSummary.end) }} (target {{ formatNumberId(periodSummary.targetKalori) }} kkal)
                </template>
                <template v-else>
                  {{ formatMonthYearId(selectedDate) }}
                </template>
              </p>
            </div>

            <div class="flex items-center gap-2">
              <div class="flex items-center bg-canvas rounded-control p-0.5 border border-line">
                <button
                  type="button"
                  class="px-2.5 py-1 rounded-control text-xs font-medium transition-colors"
                  :class="chartMode === 'week' ? 'bg-hero text-white' : 'text-ink-muted hover:text-ink'"
                  @click="chartMode = 'week'"
                >
                  7 hari
                </button>
                <button
                  type="button"
                  class="px-2.5 py-1 rounded-control text-xs font-medium transition-colors"
                  :class="chartMode === 'month' ? 'bg-hero text-white' : 'text-ink-muted hover:text-ink'"
                  @click="chartMode = 'month'"
                >
                  Bulan
                </button>
              </div>

              <div class="flex items-center gap-1">
                <button
                  type="button"
                  class="p-1.5 rounded-control border border-line text-ink-muted hover:text-ink"
                  aria-label="Periode sebelumnya"
                  @click="shiftPeriod(-1)"
                >
                  <Icon name="lucide:chevron-left" class="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="p-1.5 rounded-control border border-line text-ink-muted hover:text-ink"
                  aria-label="Periode berikutnya"
                  @click="shiftPeriod(1)"
                >
                  <Icon name="lucide:chevron-right" class="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div v-if="loadingPeriod && !periodSummary" class="h-60 rounded-control bg-canvas animate-pulse" />
          <WeekBarChart
            v-else-if="periodSummary"
            :series="periodSummary.stats.seri"
            :target-kalori="periodSummary.targetKalori"
            :mode="chartMode"
            :active-date="selectedDate"
            @select-date="(d) => (selectedDate = d)"
          />

          <div
            v-if="periodSummary"
            class="mt-4 pt-3 border-t border-line/70 grid grid-cols-3 gap-2 text-xs"
          >
            <div>
              <span class="text-ink-muted block">Total periode</span>
              <span class="font-semibold text-ink tabular-nums">
                {{ formatNumberId(periodSummary.stats.totalKalori) }} kkal
              </span>
            </div>
            <div>
              <span class="text-ink-muted block">Terendah tercatat</span>
              <span class="font-semibold text-ink tabular-nums">
                {{
                  periodSummary.stats.terendah
                    ? `${formatNumberId(periodSummary.stats.terendah.totalKalori)} kkal`
                    : '-'
                }}
              </span>
            </div>
            <div>
              <span class="text-ink-muted block">Lewat target</span>
              <span class="font-semibold text-ink tabular-nums">
                {{ periodSummary.stats.hariMelewatiTarget }} hari
              </span>
            </div>
          </div>
        </section>

        <MacroWaterCard
          v-if="daySummary"
          class="lg:col-span-5"
          :total-gula-g="daySummary.day.totalGulaG"
          :target-gula-g="daySummary.targetGulaG"
          :persentase-gula="daySummary.day.persentaseGula"
          :melewati-target-gula="daySummary.day.melewatiTargetGula"
          :saran-gula="dailyAdvice.saranGula"
          :protein-g="daySummary.day.makro.proteinG"
          :karbo-g="daySummary.day.makro.karboG"
          :lemak-g="daySummary.day.makro.lemakG"
          :ada-makro="daySummary.day.makro.adaData"
          :tampilkan-air="user?.tampilkanAir ?? true"
          :water-gelas="daySummary.waterGelas"
          :target-air-gelas="daySummary.targetAirGelas"
          :perintah-air="dailyAdvice.perintahAir"
          :air-terpenuhi="dailyAdvice.airTerpenuhi"
          @update-water="handleUpdateWater"
        />
      </div>

      <section
        class="bg-surface rounded-card p-5 border border-line/60 space-y-4"
        :class="useEntranceClass ? 'dash-stagger-3' : ''"
      >
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 class="text-base font-bold text-ink">Catatan makanan & minuman</h2>
            <p class="text-xs text-ink-muted mt-0.5">
              Input sendiri nama, kalori, dan gula dari makanan atau minuman yang Anda konsumsi.
            </p>
          </div>

          <div class="relative flex items-center gap-2">
            <button
              type="button"
              :disabled="copying"
              class="px-3.5 py-2 rounded-control border border-line bg-canvas text-xs font-medium text-ink hover:bg-surface-soft transition-colors inline-flex items-center gap-1.5"
              @click="copyMenuOpen = !copyMenuOpen"
            >
              <Icon name="lucide:copy" class="w-3.5 h-3.5" aria-hidden="true" />
              <span>{{ copying ? 'Menyalin...' : 'Salin dari kemarin' }}</span>
            </button>

            <div
              v-if="copyMenuOpen"
              class="absolute right-0 top-full mt-1.5 w-52 bg-surface border border-line rounded-control py-1 z-20"
            >
              <button
                type="button"
                class="w-full text-left px-3.5 py-2 text-xs font-medium text-ink hover:bg-canvas"
                @click="handleCopyYesterday()"
              >
                Salin seluruh hari kemarin
              </button>
              <button
                v-for="meal in mealOrder"
                :key="meal"
                type="button"
                class="w-full text-left px-3.5 py-2 text-xs text-ink-muted hover:text-ink hover:bg-canvas"
                @click="handleCopyYesterday(meal)"
              >
                Salin {{ MEAL_LABELS[meal].toLowerCase() }} kemarin
              </button>
            </div>
          </div>
        </div>

        <div v-if="favoriteFoods.length > 0" class="flex items-center gap-1.5 flex-wrap">
          <span class="text-xs text-ink-muted mr-1">Tambah cepat:</span>
          <button
            v-for="food in favoriteFoods"
            :key="food.id"
            type="button"
            :disabled="quickAddingId === food.id"
            class="px-3 py-1.5 rounded-pill bg-surface-soft text-ink text-xs font-medium hover:bg-accent/30 transition-colors inline-flex items-center gap-1.5"
            @click="handleQuickAddFavorite(food)"
          >
            <Icon name="lucide:plus" class="w-3 h-3" aria-hidden="true" />
            <span>{{ food.nama }}</span>
            <span class="text-ink-muted tabular-nums">{{ food.kaloriPerPorsi }}</span>
          </button>
        </div>

        <div v-if="loadingEntries && !entriesRes" class="space-y-2.5">
          <div v-for="n in 3" :key="n" class="h-12 rounded-control bg-canvas animate-pulse" />
        </div>

        <div
          v-else-if="(entriesRes?.entries.length ?? 0) === 0"
          class="py-8 px-4 rounded-control bg-canvas text-center space-y-3"
        >
          <p class="text-sm text-ink-muted">
            Belum ada makanan atau minuman hari ini. Catat asupan pertamamu.
          </p>
          <button
            type="button"
            class="px-4 py-2 rounded-pill bg-hero text-white text-xs font-semibold inline-flex items-center gap-1.5"
            @click="openAddFoodModal()"
          >
            <Icon name="lucide:plus" class="w-3.5 h-3.5" aria-hidden="true" />
            <span>Catat makanan atau minuman</span>
          </button>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="group in groupedEntries"
            :key="group.key"
            class="rounded-control border border-line/80 p-3.5 bg-canvas/40"
          >
            <div class="flex items-center justify-between gap-2 pb-2 mb-1 border-b border-line/70">
              <div class="flex items-center gap-2">
                <h3 class="text-sm font-semibold text-ink">{{ group.label }}</h3>
                <button
                  type="button"
                  class="p-1 rounded-control text-ink-muted hover:text-ink hover:bg-surface"
                  :aria-label="`Tambah catatan untuk ${group.label}`"
                  @click="openAddFoodModal({ jenisMakan: group.key })"
                >
                  <Icon name="lucide:plus" class="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <span class="text-xs font-semibold text-ink-muted tabular-nums">
                {{ formatNumberId(group.subtotal) }} kkal
              </span>
            </div>

            <p v-if="group.items.length === 0" class="py-3 text-xs text-ink-muted">
              Belum ada catatan untuk {{ group.label.toLowerCase() }}.
            </p>

            <TransitionGroup v-else name="entry-list" tag="ul" class="divide-y divide-line/50">
              <EntryRow
                v-for="entry in group.items"
                :key="entry.id"
                :entry="entry"
                @edit="openEditFoodModal"
                @remove="handleDeleteEntry"
              />
            </TransitionGroup>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>
