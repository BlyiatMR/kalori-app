<script setup lang="ts">
const props = defineProps<{
  persentase: number
  melewatiTarget: boolean
  size?: number
}>()

const prefersReduced = useReducedMotion()
const svgSize = computed(() => props.size ?? 96)
const strokeWidth = 9
const radius = computed(() => (svgSize.value - strokeWidth) / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)
const clamped = computed(() => Math.max(0, Math.min(100, props.persentase)))
const dashOffset = computed(() => circumference.value * (1 - clamped.value / 100))
</script>

<template>
  <div
    class="relative inline-flex items-center justify-center shrink-0"
    :style="{ width: `${svgSize}px`, height: `${svgSize}px` }"
    role="img"
    :aria-label="`Progres kalori ${clamped} persen dari target`"
  >
    <svg :width="svgSize" :height="svgSize" class="-rotate-90">
      <circle
        :cx="svgSize / 2"
        :cy="svgSize / 2"
        :r="radius"
        fill="none"
        stroke="rgba(255, 255, 255, 0.14)"
        :stroke-width="strokeWidth"
      />
      <circle
        :cx="svgSize / 2"
        :cy="svgSize / 2"
        :r="radius"
        fill="none"
        :stroke="melewatiTarget ? 'rgb(var(--color-danger))' : 'rgb(var(--color-accent))'"
        :stroke-width="strokeWidth"
        stroke-linecap="round"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset"
        :style="{
          transition: prefersReduced ? 'none' : 'stroke-dashoffset 280ms cubic-bezier(0.2, 0.8, 0.2, 1), stroke 200ms ease',
        }"
      />
    </svg>
    <div class="absolute inset-0 flex flex-col items-center justify-center text-white">
      <span class="text-base font-bold tabular-nums leading-none">{{ clamped }}%</span>
    </div>
  </div>
</template>

