<script setup lang="ts">
import { formatNumberId } from '~~/shared/utils/calories'

const props = defineProps<{
  value: number
  duration?: number
}>()

const prefersReduced = useReducedMotion()
const displayValue = ref(props.value)
let rafId: number | null = null

watch(
  () => props.value,
  (nextVal, prevVal) => {
    if (!import.meta.client || prefersReduced.value || prevVal === undefined) {
      displayValue.value = nextVal
      return
    }
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
    }
    const startVal = displayValue.value
    const diff = nextVal - startVal
    if (diff === 0) return

    const duration = props.duration ?? 240
    const startTime = performance.now()

    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      displayValue.value = Math.round(startVal + diff * eased)
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        displayValue.value = nextVal
        rafId = null
      }
    }
    rafId = requestAnimationFrame(step)
  },
)

onBeforeUnmount(() => {
  if (rafId !== null && import.meta.client) {
    cancelAnimationFrame(rafId)
  }
})
</script>

<template>
  <span class="tabular-nums">{{ formatNumberId(displayValue) }}</span>
</template>

