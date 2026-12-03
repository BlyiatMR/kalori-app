<script setup lang="ts">
import type { FoodEntryItem } from '~~/shared/types/kalori'
import { analyzeSugarIntake, CATEGORY_LABELS } from '~~/shared/utils/calories'

const props = defineProps<{
  entries: FoodEntryItem[]
  targetGulaG: number
  waterGelas: number
  targetAirGelas: number
}>()

const showDetailsWhenSafe = ref(false)

const analysis = computed(() =>
  analyzeSugarIntake({
    entries: props.entries,
    targetGulaG: props.targetGulaG,
    waterGelas: props.waterGelas,
    targetAirGelas: props.targetAirGelas,
  }),
)

const showConsequences = computed(
  () => analysis.value.status !== 'aman' || showDetailsWhenSafe.value,
)

const statusBadgeText = computed(() => {
  if (analysis.value.status === 'melewati') return 'Melewati batas'
  if (analysis.value.status === 'mendekati') return 'Mendekati batas'
  return 'Dalam batas'
})
</script>

<template>
  <section
    class="bg-surface rounded-card p-5 border space-y-4"
    :class="analysis.status === 'melewati' ? 'border-danger/60' : 'border-line/60'"
    aria-label="Analisis konsumsi gula harian"
  >
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div class="flex items-center gap-2.5 flex-wrap">
          <h2 class="text-base font-bold text-ink">Analisis konsumsi gula</h2>
          <span
            class="px-2.5 py-0.5 rounded-pill text-xs font-semibold"
            :class="
              analysis.status === 'melewati'
                ? 'bg-danger/15 text-danger'
                : analysis.status === 'mendekati'
                  ? 'bg-surface-soft text-ink'
                  : 'bg-surface-soft text-accent-ink dark:text-accent'
            "
          >
            {{ statusBadgeText }}
          </span>
        </div>
        <p class="text-xs text-ink-muted mt-0.5">
          Dihitung otomatis dari kolom gula (gram) pada makanan dan minuman yang Anda masukkan.
        </p>
      </div>

      <div class="text-right">
        <p
          class="text-lg font-bold tabular-nums"
          :class="analysis.status === 'melewati' ? 'text-danger' : 'text-ink'"
        >
          {{ analysis.totalGulaG }} / {{ analysis.targetGulaG }} g
        </p>
        <p class="text-xs text-ink-muted tabular-nums">{{ analysis.persentase }}% dari batas harian</p>
      </div>
    </div>

    <div class="h-2.5 w-full rounded-full bg-canvas overflow-hidden">
      <div
        class="h-full rounded-full transition-all duration-200"
        :class="analysis.status === 'melewati' ? 'bg-danger' : 'bg-accent'"
        :style="{ width: `${Math.min(100, analysis.persentase)}%` }"
      />
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="rounded-control bg-canvas px-3.5 py-2.5">
        <p class="text-xs text-ink-muted">Dari minuman</p>
        <p class="text-base font-bold text-ink tabular-nums mt-0.5">
          {{ analysis.gulaDariMinumanG }} g
        </p>
      </div>

      <div class="rounded-control bg-canvas px-3.5 py-2.5">
        <p class="text-xs text-ink-muted">Dari makanan</p>
        <p class="text-base font-bold text-ink tabular-nums mt-0.5">
          {{ analysis.gulaDariMakananG }} g
        </p>
      </div>

      <div class="rounded-control bg-canvas px-3.5 py-2.5">
        <p class="text-xs text-ink-muted">Sumber gula terbesar</p>
        <p v-if="analysis.kontributorTertinggi.length > 0" class="text-sm font-semibold text-ink truncate mt-0.5">
          {{ analysis.kontributorTertinggi[0]?.nama }}
          <span class="text-xs font-normal text-ink-muted tabular-nums">
            ({{ analysis.kontributorTertinggi[0]?.gulaG }} g · {{ CATEGORY_LABELS[analysis.kontributorTertinggi[0]!.kategori] }})
          </span>
        </p>
        <p v-else class="text-xs text-ink-muted mt-1">Belum ada catatan gula</p>
      </div>
    </div>

    <div
      role="status"
      class="rounded-control p-3.5 border flex items-start gap-2.5 text-sm"
      :class="
        analysis.status === 'melewati'
          ? 'bg-danger/10 border-danger/40 text-danger'
          : 'bg-canvas border-line text-ink'
      "
    >
      <Icon
        :name="analysis.status === 'melewati' ? 'lucide:alert-triangle' : 'lucide:info'"
        class="w-4 h-4 shrink-0 mt-0.5"
        aria-hidden="true"
      />
      <p class="font-medium leading-relaxed text-xs sm:text-sm">{{ analysis.peringatan }}</p>
    </div>

    <div class="space-y-2.5">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm font-bold text-ink">
          Konsekuensi jika kelebihan gula berulang
        </h3>
        <button
          v-if="analysis.status === 'aman'"
          type="button"
          class="text-xs font-medium text-ink-muted hover:text-ink underline underline-offset-2"
          @click="showDetailsWhenSafe = !showDetailsWhenSafe"
        >
          {{ showDetailsWhenSafe ? 'Sembunyikan rincian' : 'Lihat rincian risiko' }}
        </button>
      </div>

      <div v-if="showConsequences" class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div
          v-for="item in analysis.konsekuensi"
          :key="item.judul"
          class="rounded-control border border-line/80 bg-canvas/60 p-3 space-y-1"
        >
          <p class="text-xs font-bold text-ink">{{ item.judul }}</p>
          <p class="text-xs text-ink-muted leading-relaxed">{{ item.penjelasan }}</p>
        </div>
      </div>
    </div>

    <div class="rounded-control bg-surface-soft p-4 space-y-2">
      <h3 class="text-sm font-bold text-ink">Solusi yang bisa dilakukan</h3>
      <ul class="space-y-1.5">
        <li
          v-for="(tip, idx) in analysis.solusi"
          :key="idx"
          class="flex items-start gap-2 text-xs text-ink leading-relaxed"
        >
          <Icon name="lucide:check" class="w-4 h-4 text-accent-ink dark:text-accent shrink-0 mt-0.5" aria-hidden="true" />
          <span>{{ tip }}</span>
        </li>
      </ul>
    </div>

    <p class="text-[11px] text-ink-muted">
      Catatan: analisis ini adalah informasi edukasi umum berdasarkan angka yang Anda input, bukan diagnosis medis.
    </p>
  </section>
</template>

