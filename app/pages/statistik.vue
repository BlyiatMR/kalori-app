<script setup lang="ts">
import type {
  DaySummaryApiResponse,
  FoodEntryItem,
  PeriodSummaryApiResponse,
} from '~~/shared/types/kalori'
import { formatNumberId } from '~~/shared/utils/calories'
import {
  addDays,
  addMonths,
  formatDateLabelId,
  formatDayMonthShort,
  formatMonthYearId,
} from '~~/shared/utils/dates'

const { user } = useAuthUser()
const { selectedDate, dataVersion } = useKaloriState()
const router = useRouter()

const activeRange = ref<'week' | 'month'>('month')
const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined

const { data: statsBundle, pending } = await useAsyncData(
  'statistik-bundle',
  async () => {
    const [periodRes, monthRes, dayRes, entriesRes] = await Promise.all([
      $fetch<PeriodSummaryApiResponse>('/api/summary', {
        headers,
        query: { range: activeRange.value, date: selectedDate.value },
      }),
      $fetch<PeriodSummaryApiResponse>('/api/summary', {
        headers,
        query: { range: 'month', date: selectedDate.value },
      }),
      $fetch<DaySummaryApiResponse>('/api/summary', {
        headers,
        query: { range: 'day', date: selectedDate.value },
      }),
      $fetch<{ entries: FoodEntryItem[] }>('/api/entries', {
        headers,
        query: { date: selectedDate.value },
      }),
    ])
    return { periodRes, monthRes, dayRes, entriesRes }
  },
  { watch: [activeRange, selectedDate, dataVersion] },
)

const periodRes = computed(() => statsBundle.value?.periodRes ?? null)
const monthRes = computed(() => statsBundle.value?.monthRes ?? null)
const dayRes = computed(() => statsBundle.value?.dayRes ?? null)
const dayEntries = computed(() => statsBundle.value?.entriesRes.entries ?? [])

function shift(delta: number) {
  selectedDate.value =
    activeRange.value === 'week'
      ? addDays(selectedDate.value, delta * 7)
      : addMonths(selectedDate.value, delta)
}

function openDateOnDashboard(tanggal: string) {
  selectedDate.value = tanggal
  router.push('/')
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-ink tracking-tight">Statistik</h1>
        <p class="text-sm text-ink-muted mt-0.5">
          Pola asupan mingguan, bulanan, peta panas target, dan analisis konsumsi gula ({{ formatDateLabelId(selectedDate) }}).
        </p>
      </div>

      <div class="flex items-center gap-2">
        <div class="flex items-center bg-surface rounded-control p-0.5 border border-line">
          <button
            type="button"
            class="px-3 py-1.5 rounded-control text-xs font-medium transition-colors"
            :class="activeRange === 'week' ? 'bg-hero text-white' : 'text-ink-muted hover:text-ink'"
            @click="activeRange = 'week'"
          >
            Mingguan
          </button>
          <button
            type="button"
            class="px-3 py-1.5 rounded-control text-xs font-medium transition-colors"
            :class="activeRange === 'month' ? 'bg-hero text-white' : 'text-ink-muted hover:text-ink'"
            @click="activeRange = 'month'"
          >
            Bulanan
          </button>
        </div>

        <button
          type="button"
          class="p-2 rounded-control bg-surface border border-line text-ink-muted hover:text-ink"
          aria-label="Periode sebelumnya"
          @click="shift(-1)"
        >
          <Icon name="lucide:chevron-left" class="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="p-2 rounded-control bg-surface border border-line text-ink-muted hover:text-ink"
          aria-label="Periode berikutnya"
          @click="shift(1)"
        >
          <Icon name="lucide:chevron-right" class="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </header>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div class="bg-surface rounded-card p-4 border border-line/60">
        <p class="text-xs text-ink-muted">Total kalori</p>
        <p class="mt-1.5 text-xl font-bold text-ink tabular-nums">
          {{ formatNumberId(periodRes?.stats.totalKalori ?? 0) }} kkal
        </p>
      </div>
      <div class="bg-surface rounded-card p-4 border border-line/60">
        <p class="text-xs text-ink-muted">Rata-rata hari aktif</p>
        <p class="mt-1.5 text-xl font-bold text-ink tabular-nums">
          {{ formatNumberId(periodRes?.stats.rataRataHarian ?? 0) }} kkal
        </p>
      </div>
      <div class="bg-surface rounded-card p-4 border border-line/60">
        <p class="text-xs text-ink-muted">Hari tertinggi</p>
        <p class="mt-1.5 text-xl font-bold text-ink tabular-nums">
          {{
            periodRes?.stats.tertinggi
              ? `${formatNumberId(periodRes.stats.tertinggi.totalKalori)} kkal`
              : '-'
          }}
        </p>
        <p v-if="periodRes?.stats.tertinggi" class="text-xs text-ink-muted mt-0.5">
          {{ formatDayMonthShort(periodRes.stats.tertinggi.tanggal) }}
        </p>
      </div>
      <div class="bg-surface rounded-card p-4 border border-line/60">
        <p class="text-xs text-ink-muted">Lewat target kalori</p>
        <p class="mt-1.5 text-xl font-bold text-ink tabular-nums">
          {{ periodRes?.stats.hariMelewatiTarget ?? 0 }} hari
        </p>
        <p class="text-xs text-ink-muted mt-0.5">
          Dari {{ periodRes?.stats.hariTercatat ?? 0 }} hari tercatat
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="bg-surface rounded-card p-4 border border-line/60">
        <p class="text-xs text-ink-muted">Total masukan gula periode</p>
        <p class="mt-1.5 text-xl font-bold text-ink tabular-nums">
          {{ periodRes?.sugarStats.totalGulaG ?? 0 }} g
        </p>
      </div>
      <div class="bg-surface rounded-card p-4 border border-line/60">
        <p class="text-xs text-ink-muted">Rata-rata gula hari aktif</p>
        <p class="mt-1.5 text-xl font-bold text-ink tabular-nums">
          {{ periodRes?.sugarStats.rataRataGulaHarian ?? 0 }} g / {{ periodRes?.targetGulaG ?? 50 }} g
        </p>
      </div>
      <div
        class="bg-surface rounded-card p-4 border"
        :class="(periodRes?.sugarStats.hariMelewatiGula ?? 0) > 0 ? 'border-danger/50' : 'border-line/60'"
      >
        <p class="text-xs text-ink-muted">Hari melewati batas gula</p>
        <p
          class="mt-1.5 text-xl font-bold tabular-nums"
          :class="(periodRes?.sugarStats.hariMelewatiGula ?? 0) > 0 ? 'text-danger' : 'text-ink'"
        >
          {{ periodRes?.sugarStats.hariMelewatiGula ?? 0 }} hari
        </p>
      </div>
    </div>

    <SugarAnalysisCard
      v-if="dayRes"
      :entries="dayEntries"
      :target-gula-g="dayRes.targetGulaG"
      :water-gelas="dayRes.waterGelas"
      :target-air-gelas="dayRes.targetAirGelas ?? user?.targetAirGelas ?? 8"
    />

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <section class="lg:col-span-7 bg-surface rounded-card p-5 border border-line/60">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-bold text-ink">
            {{
              activeRange === 'week'
                ? 'Grafik 7 hari'
                : `Grafik harian ${formatMonthYearId(selectedDate)}`
            }}
          </h2>
          <span v-if="periodRes" class="text-xs text-ink-muted tabular-nums">
            Target {{ formatNumberId(periodRes.targetKalori) }} kkal
          </span>
        </div>

        <div v-if="pending && !periodRes" class="h-60 rounded-control bg-canvas animate-pulse" />
        <WeekBarChart
          v-else-if="periodRes"
          :series="periodRes.stats.seri"
          :target-kalori="periodRes.targetKalori"
          :mode="activeRange"
          @select-date="openDateOnDashboard"
        />
      </section>

      <section class="lg:col-span-5 bg-surface rounded-card p-5 border border-line/60">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-bold text-ink">
            Peta panas {{ formatMonthYearId(selectedDate) }}
          </h2>
        </div>

        <MonthHeatmap
          v-if="monthRes"
          :series="monthRes.stats.seri"
          :target-kalori="monthRes.targetKalori"
          @select-date="openDateOnDashboard"
        />
      </section>
    </div>
  </div>
</template>
