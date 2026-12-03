<script setup lang="ts">
import type { FoodEntryItem } from '~~/shared/types/kalori'
import { CATEGORY_LABELS, formatNumberId } from '~~/shared/utils/calories'

defineProps<{
  entry: FoodEntryItem
}>()

const emit = defineEmits<{
  edit: [entry: FoodEntryItem]
  remove: [entry: FoodEntryItem]
}>()
</script>

<template>
  <li
    class="group flex items-center justify-between gap-3 py-3 px-3.5 rounded-control hover:bg-canvas/80 transition-colors"
  >
    <div class="min-w-0 flex-1">
      <div class="flex items-baseline gap-2 flex-wrap">
        <span class="font-medium text-ink text-sm truncate">{{ entry.nama }}</span>
        <span class="text-[11px] px-1.5 py-0.5 rounded bg-surface-soft text-ink-muted">
          {{ CATEGORY_LABELS[entry.kategori] || 'Makanan' }}
        </span>
        <span v-if="entry.porsi !== 1" class="text-xs text-ink-muted tabular-nums">
          {{ entry.porsi }} porsi
        </span>
      </div>
      <div class="mt-0.5 flex items-center gap-3 text-xs text-ink-muted flex-wrap">
        <span class="tabular-nums">{{ entry.waktu }}</span>
        <span v-if="entry.gulaG != null" class="tabular-nums">
          Gula {{ entry.gulaG }} g
        </span>
        <span
          v-if="entry.proteinG != null || entry.karboG != null || entry.lemakG != null"
          class="tabular-nums"
        >
          P {{ entry.proteinG ?? 0 }} g / K {{ entry.karboG ?? 0 }} g / L {{ entry.lemakG ?? 0 }} g
        </span>
      </div>
    </div>

    <div class="flex items-center gap-2 shrink-0">
      <span class="text-sm font-semibold text-ink tabular-nums">
        {{ formatNumberId(entry.kalori) }} kkal
      </span>

      <button
        type="button"
        class="p-1.5 rounded-control text-ink-muted hover:text-ink hover:bg-surface transition-colors"
        :aria-label="`Ubah ${entry.nama}`"
        @click="emit('edit', entry)"
      >
        <Icon name="lucide:pencil" class="w-4 h-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        class="p-1.5 rounded-control text-ink-muted hover:text-danger hover:bg-danger/10 transition-colors"
        :aria-label="`Hapus ${entry.nama}`"
        @click="emit('remove', entry)"
      >
        <Icon name="lucide:trash-2" class="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  </li>
</template>
