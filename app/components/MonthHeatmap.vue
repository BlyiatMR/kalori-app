<script setup lang="ts">
import type { DailyTotalRow } from '~~/shared/utils/calories'
import { formatNumberId } from '~~/shared/utils/calories'
import { formatDayMonthShort, parseDateStr } from '~~/shared/utils/dates'

const props = defineProps<{
  series: DailyTotalRow[]
  targetKalori: number
}>()

const emit = defineEmits<{
  selectDate: [tanggal: string]
}>()

const dayHeaders = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

const leadingEmptyCount = computed(() => {
  const first = props.series[0]
  if (!first) return 0
  const jsDay = parseDateStr(first.tanggal).getUTCDay()
  return jsDay === 0 ? 6 : jsDay - 1
})

function cellClass(total: number): string {
  if (total === 0) return 'bg-canvas text-ink-muted'
  const ratio = total / Math.max(1, props.targetKalori)
  if (ratio > 1.05) return 'bg-danger/20 text-danger border border-danger/40'
  if (ratio >= 0.85) return 'bg-accent text-accent-ink font-semibold'
  if (ratio >= 0.5) return 'bg-accent/45 text-ink'
  return 'bg-accent/20 text-ink'
}
</script>

<template>
  <div>
    <div class="grid grid-cols-7 gap-1.5 text-center text-xs text-ink-muted mb-2">
      <span v-for="h in dayHeaders" :key="h">{{ h }}</span>
    </div>

    <div class="grid grid-cols-7 gap-1.5">
      <div v-for="n in leadingEmptyCount" :key="`empty-${n}`" class="h-10 rounded-control" />

      <button
        v-for="item in series"
        :key="item.tanggal"
        type="button"
        class="h-10 rounded-control text-xs tabular-nums flex flex-col items-center justify-center transition-opacity hover:opacity-85"
        :class="cellClass(item.totalKalori)"
        :title="`${formatDayMonthShort(item.tanggal)}: ${formatNumberId(item.totalKalori)} kkal`"
        :aria-label="`${formatDayMonthShort(item.tanggal)}, ${formatNumberId(item.totalKalori)} kkal`"
        @click="emit('selectDate', item.tanggal)"
      >
        <span>{{ Number(item.tanggal.slice(8, 10)) }}</span>
      </button>
    </div>

    <div class="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
      <span class="inline-flex items-center gap-1.5">
        <span class="w-3 h-3 rounded bg-canvas border border-line" /> Kosong
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="w-3 h-3 rounded bg-accent/35" /> Di bawah target
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="w-3 h-3 rounded bg-accent" /> Mendekati target
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="w-3 h-3 rounded bg-danger/30 border border-danger/50" /> Melewati target
      </span>
    </div>
  </div>
</template>

