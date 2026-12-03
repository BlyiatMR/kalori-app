<script setup lang="ts">
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Tooltip,
  type ChartConfiguration,
  type Plugin,
} from 'chart.js'
import type { DailyTotalRow } from '~~/shared/utils/calories'
import { formatNumberId } from '~~/shared/utils/calories'
import { formatDayMonthShort, formatShortDayId } from '~~/shared/utils/dates'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip)

const props = defineProps<{
  series: DailyTotalRow[]
  targetKalori: number
  mode: 'week' | 'month'
  activeDate?: string
}>()

const emit = defineEmits<{
  selectDate: [tanggal: string]
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const hoveredIndex = ref<number | null>(null)
const tooltipState = ref<{
  visible: boolean
  left: number
  top: number
  label: string
  valueText: string
}>({
  visible: false,
  left: 0,
  top: 0,
  label: '',
  valueText: '',
})

const prefersReduced = useReducedMotion()
let chartInstance: Chart<'bar'> | null = null

function getCssRgb(varName: string, alpha = 1): string {
  if (!import.meta.client) return '#34C759'
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim()
  if (!raw) return '#34C759'
  const [r, g, b] = raw.split(/\s+/)
  return alpha < 1 ? `rgba(${r}, ${g}, ${b}, ${alpha})` : `rgb(${r}, ${g}, ${b})`
}

function buildLabels(): string[] {
  return props.series.map((item) =>
    props.mode === 'week' ? formatShortDayId(item.tanggal) : String(Number(item.tanggal.slice(8, 10))),
  )
}

function computeBarColors(): string[] {
  const accent = getCssRgb('--color-accent')
  const hero = getCssRgb('--color-hero')
  const danger = getCssRgb('--color-danger')
  const muted = getCssRgb('--color-line')

  return props.series.map((item, idx) => {
    if (hoveredIndex.value === idx) {
      return hero
    }
    if (item.totalKalori === 0) {
      return muted
    }
    if (item.totalKalori > props.targetKalori) {
      return danger
    }
    return accent
  })
}

const targetLinePlugin: Plugin<'bar'> = {
  id: 'kaloriTargetLine',
  afterDatasetsDraw(chart) {
    const yScale = chart.scales.y
    const xScale = chart.scales.x
    if (!yScale || !xScale) return

    const y = yScale.getPixelForValue(props.targetKalori)
    if (y < chart.chartArea.top || y > chart.chartArea.bottom) return

    const ctx = chart.ctx
    ctx.save()
    ctx.beginPath()
    ctx.setLineDash([5, 4])
    ctx.lineWidth = 1.5
    ctx.strokeStyle = getCssRgb('--color-ink-muted', 0.65)
    ctx.moveTo(chart.chartArea.left, y)
    ctx.lineTo(chart.chartArea.right, y)
    ctx.stroke()
    ctx.restore()
  },
}

function renderChart() {
  if (!canvasRef.value) return
  const ctx = canvasRef.value.getContext('2d')
  if (!ctx) return

  const maxData = Math.max(...props.series.map((s) => s.totalKalori), props.targetKalori, 500)
  const suggestedMax = Math.ceil((maxData * 1.15) / 200) * 200

  const config: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: buildLabels(),
      datasets: [
        {
          data: props.series.map((s) => s.totalKalori),
          backgroundColor: computeBarColors(),
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: props.mode === 'week' ? 36 : 14,
          categoryPercentage: 0.72,
          barPercentage: 0.78,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: prefersReduced.value ? false : { duration: 280, easing: 'easeOutQuart' },
      interaction: {
        mode: 'index',
        intersect: false,
      },
      onHover: (_event, elements) => {
        const nextIdx = elements[0]?.index ?? null
        if (nextIdx !== hoveredIndex.value) {
          hoveredIndex.value = nextIdx
          if (chartInstance?.data.datasets[0]) {
            chartInstance.data.datasets[0].backgroundColor = computeBarColors()
            chartInstance.update('none')
          }
        }
      },
      onClick: (_event, elements) => {
        const idx = elements[0]?.index
        if (idx !== undefined && props.series[idx]) {
          emit('selectDate', props.series[idx].tanggal)
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: false,
          external: (context) => {
            const { tooltip } = context
            if (tooltip.opacity === 0) {
              tooltipState.value.visible = false
              return
            }
            const dp = tooltip.dataPoints[0]
            if (!dp) return
            const item = props.series[dp.dataIndex]
            if (!item) return

            tooltipState.value = {
              visible: true,
              left: tooltip.caretX,
              top: Math.max(8, tooltip.caretY - 12),
              label: formatDayMonthShort(item.tanggal),
              valueText: `${formatNumberId(item.totalKalori)} kkal`,
            }
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: getCssRgb('--color-ink-muted'),
            font: { family: '"Plus Jakarta Sans Variable", system-ui, sans-serif', size: 12 },
          },
        },
        y: {
          beginAtZero: true,
          suggestedMax,
          border: { display: false },
          grid: {
            color: getCssRgb('--color-line', 0.55),
          },
          ticks: {
            maxTicksLimit: 5,
            color: getCssRgb('--color-ink-muted'),
            font: { family: '"Plus Jakarta Sans Variable", system-ui, sans-serif', size: 11 },
            callback: (val) => formatNumberId(Number(val)),
          },
        },
      },
    },
    plugins: [targetLinePlugin],
  }

  chartInstance = new Chart(ctx, config)
}

function updateChartData() {
  if (!chartInstance) {
    renderChart()
    return
  }
  const maxData = Math.max(...props.series.map((s) => s.totalKalori), props.targetKalori, 500)
  const suggestedMax = Math.ceil((maxData * 1.15) / 200) * 200

  chartInstance.data.labels = buildLabels()
  if (chartInstance.data.datasets[0]) {
    chartInstance.data.datasets[0].data = props.series.map((s) => s.totalKalori)
    chartInstance.data.datasets[0].backgroundColor = computeBarColors()
    chartInstance.data.datasets[0].maxBarThickness = props.mode === 'week' ? 36 : 14
  }
  if (chartInstance.options.scales?.y) {
    chartInstance.options.scales.y.suggestedMax = suggestedMax
  }
  chartInstance.update(prefersReduced.value ? 'none' : 'default')
}

onMounted(() => {
  renderChart()
})

watch(
  () => [props.series, props.targetKalori, props.mode],
  () => {
    hoveredIndex.value = null
    tooltipState.value.visible = false
    updateChartData()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  chartInstance?.destroy()
  chartInstance = null
})
</script>

<template>
  <div class="relative h-56 sm:h-64 w-full">
    <canvas
      ref="canvasRef"
      role="img"
      :aria-label="
        mode === 'week'
          ? 'Grafik batang kalori mingguan dengan garis target harian'
          : 'Grafik batang kalori bulanan dengan garis target harian'
      "
    />
    <div
      v-if="tooltipState.visible"
      class="pointer-events-none absolute -translate-x-1/2 -translate-y-full bg-hero text-white text-xs font-semibold px-2.5 py-1.5 rounded-control whitespace-nowrap z-10 tabular-nums"
      :style="{ left: `${tooltipState.left}px`, top: `${tooltipState.top}px` }"
    >
      <span>{{ tooltipState.valueText }}</span>
      <span class="text-white/65 font-normal ml-1.5">{{ tooltipState.label }}</span>
    </div>
  </div>
</template>

