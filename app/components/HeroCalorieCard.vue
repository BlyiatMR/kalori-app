<script setup lang="ts">
import type { DaySummaryResult } from '~~/shared/utils/calories'
import { formatNumberId } from '~~/shared/utils/calories'

const props = defineProps<{
  summary: DaySummaryResult
  dateLabel: string
}>()

const statusLine = computed(() => {
  if (props.summary.melewatiTarget) {
    return `Melebihi target ${formatNumberId(Math.abs(props.summary.sisaKalori))} kkal`
  }
  if (props.summary.sisaKalori === 0) {
    return 'Pas mencapai target harian'
  }
  return `Tersisa ${formatNumberId(props.summary.sisaKalori)} kkal lagi`
})
</script>

<template>
  <section
    class="bg-hero text-white rounded-card p-6 flex flex-col justify-between gap-5"
    aria-label="Ringkasan kalori hari ini"
  >
    <div class="flex items-start justify-between gap-4">
      <div>
        <p class="text-sm text-white/75 font-medium">Kalori hari ini</p>
        <p class="text-xs text-white/55 mt-0.5">{{ dateLabel }}</p>

        <div class="mt-3 flex items-baseline gap-2 flex-wrap">
          <span class="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums">
            <AnimatedNumber :value="summary.totalKalori" />
          </span>
          <span class="text-sm text-white/65 tabular-nums">
            / {{ formatNumberId(summary.targetKalori) }} kkal
          </span>
        </div>

        <p
          class="mt-2 text-sm font-medium inline-flex items-center gap-1.5"
          :class="summary.melewatiTarget ? 'text-danger' : 'text-accent'"
        >
          <Icon
            :name="summary.melewatiTarget ? 'lucide:alert-circle' : 'lucide:check-circle-2'"
            class="w-4 h-4 shrink-0"
            aria-hidden="true"
          />
          <span>{{ statusLine }}</span>
        </p>
      </div>

      <CalorieRing
        :persentase="summary.persentase"
        :melewati-target="summary.melewatiTarget"
        :size="88"
      />
    </div>
  </section>
</template>

