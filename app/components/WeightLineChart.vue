<script setup lang="ts">
import {
  CategoryScale,
  Chart,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js'
import type { WeightItem } from '~~/shared/types/kalori'
import { formatDayMonthShort } from '~~/shared/utils/dates'

Chart.register(LineController, LineElement, PointElement, CategoryScale, LinearScale, Tooltip)

const props = defineProps<{
  weights: WeightItem[]
  unit: 'kg' | 'lb'
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const prefersReduced = useReducedMotion()
let chart: Chart<'line'> | null = null

function convertWeight(kg: number): number {
  const val = props.unit === 'lb' ? kg * 2.20462 : kg
  return Math.round(val * 10) / 10
}

function getCssRgb(varName: string, alpha = 1): string {
  if (!import.meta.client) return '#34C759'
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim()
  if (!raw) return '#34C759'
  const [r, g, b] = raw.split(/\s+/)
  return alpha < 1 ? `rgba(${r}, ${g}, ${b}, ${alpha})` : `rgb(${r}, ${g}, ${b})`
}

function buildChart() {
  if (!canvasRef.value) return
  const ctx = canvasRef.value.getContext('2d')
  if (!ctx) return

  chart?.destroy()
  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: props.weights.map((w) => formatDayMonthShort(w.tanggal)),
      datasets: [
        {
          label: `Berat (${props.unit})`,
          data: props.weights.map((w) => convertWeight(w.beratKg)),
          borderColor: getCssRgb('--color-accent'),
          backgroundColor: getCssRgb('--color-hero'),
          borderWidth: 2.5,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.28,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: prefersReduced.value ? false : { duration: 260 },
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: getCssRgb('--color-ink-muted'),
            font: { family: '"Plus Jakarta Sans Variable", system-ui, sans-serif', size: 11 },
          },
        },
        y: {
          border: { display: false },
          grid: { color: getCssRgb('--color-line', 0.55) },
          ticks: {
            color: getCssRgb('--color-ink-muted'),
            font: { family: '"Plus Jakarta Sans Variable", system-ui, sans-serif', size: 11 },
          },
        },
      },
    },
  })
}

onMounted(buildChart)
watch(() => [props.weights, props.unit], buildChart, { deep: true })
onBeforeUnmount(() => {
  chart?.destroy()
  chart = null
})
</script>

<template>
  <div class="h-56 sm:h-64 w-full">
    <canvas
      ref="canvasRef"
      role="img"
      aria-label="Grafik garis tren berat badan"
    />
  </div>
</template>

