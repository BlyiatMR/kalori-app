<script setup lang="ts">
const props = defineProps<{
  totalGulaG: number
  targetGulaG: number
  persentaseGula: number
  melewatiTargetGula: boolean
  saranGula: string
  proteinG: number
  karboG: number
  lemakG: number
  adaMakro: boolean
  tampilkanAir: boolean
  waterGelas: number
  targetAirGelas: number
  perintahAir: string
  airTerpenuhi: boolean
}>()

const emit = defineEmits<{
  updateWater: [nextGelas: number]
}>()

const macroItems = computed(() => [
  { label: 'Protein', value: props.proteinG, unit: 'g' },
  { label: 'Karbohidrat', value: props.karboG, unit: 'g' },
  { label: 'Lemak', value: props.lemakG, unit: 'g' },
])
</script>

<template>
  <section class="bg-surface-soft rounded-card p-5 flex flex-col justify-between gap-4">
    <div v-if="tampilkanAir" class="space-y-2.5">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-control bg-surface flex items-center justify-center text-accent-ink dark:text-accent shrink-0">
            <Icon name="lucide:droplets" class="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2 class="text-sm font-bold text-ink">Minum air putih hari ini</h2>
            <p class="text-xs text-ink-muted tabular-nums">
              {{ waterGelas }} / {{ targetAirGelas }} gelas
            </p>
          </div>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            class="w-8 h-8 rounded-control bg-surface text-ink hover:bg-canvas transition-colors inline-flex items-center justify-center disabled:opacity-40"
            :disabled="waterGelas <= 0"
            aria-label="Kurangi satu gelas air"
            @click="emit('updateWater', Math.max(0, waterGelas - 1))"
          >
            <Icon name="lucide:minus" class="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="px-3 h-8 rounded-pill bg-hero text-white text-xs font-semibold hover:opacity-90 transition-opacity inline-flex items-center gap-1"
            aria-label="Minum satu gelas air putih"
            @click="emit('updateWater', Math.min(30, waterGelas + 1))"
          >
            <Icon name="lucide:plus" class="w-3.5 h-3.5" aria-hidden="true" />
            <span>1 gelas</span>
          </button>
        </div>
      </div>

      <div class="flex items-center gap-1 flex-wrap" aria-hidden="true">
        <button
          v-for="idx in Math.min(12, targetAirGelas)"
          :key="idx"
          type="button"
          class="h-2.5 flex-1 min-w-[14px] rounded-full transition-colors"
          :class="idx <= waterGelas ? 'bg-accent' : 'bg-surface'"
          :title="`Setel ${idx} gelas`"
          @click="emit('updateWater', idx === waterGelas ? idx - 1 : idx)"
        />
      </div>

      <p
        class="text-xs leading-relaxed font-medium"
        :class="airTerpenuhi ? 'text-accent-ink dark:text-accent' : 'text-ink'"
      >
        {{ perintahAir }}
      </p>
    </div>

    <div class="pt-3 border-t border-line/80 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-sm font-bold text-ink">Masukan gula hari ini</h2>
        <span
          class="text-sm font-bold tabular-nums"
          :class="melewatiTargetGula ? 'text-danger' : 'text-ink'"
        >
          {{ totalGulaG }} / {{ targetGulaG }} g
        </span>
      </div>

      <div class="h-2 w-full rounded-full bg-surface overflow-hidden">
        <div
          class="h-full rounded-full transition-all duration-200"
          :class="melewatiTargetGula ? 'bg-danger' : 'bg-accent'"
          :style="{ width: `${persentaseGula}%` }"
        />
      </div>

      <div class="flex items-center justify-between gap-2">
        <p class="text-xs text-ink-muted leading-relaxed flex-1">{{ saranGula }}</p>
        <NuxtLink
          to="/statistik"
          class="text-xs font-semibold shrink-0 underline underline-offset-2"
          :class="melewatiTargetGula ? 'text-danger' : 'text-ink hover:opacity-80'"
        >
          Analisis gula
        </NuxtLink>
      </div>
    </div>

    <div v-if="adaMakro" class="pt-3 border-t border-line/80">
      <p class="text-xs font-medium text-ink-muted mb-2">Makro tercatat</p>
      <div class="grid grid-cols-3 gap-2">
        <div
          v-for="item in macroItems"
          :key="item.label"
          class="bg-surface rounded-control px-2.5 py-2"
        >
          <p class="text-[11px] text-ink-muted">{{ item.label }}</p>
          <p class="text-sm font-bold text-ink tabular-nums mt-0.5">
            {{ item.value }} <span class="text-[11px] font-normal text-ink-muted">{{ item.unit }}</span>
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
