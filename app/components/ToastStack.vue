<script setup lang="ts">
const { toasts, dismissToast } = useToast()

async function handleUndo(toast: { id: number; onUndo?: () => Promise<void> | void }) {
  if (toast.onUndo) {
    await toast.onUndo()
  }
  dismissToast(toast.id)
}
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto rounded-control px-4 py-3 flex items-center justify-between gap-3 border"
        :class="
          toast.type === 'error'
            ? 'bg-danger text-white border-danger'
            : 'bg-hero text-white border-sidebar-elevated'
        "
      >
        <p class="text-sm font-medium">{{ toast.message }}</p>

        <div class="flex items-center gap-2 shrink-0">
          <button
            v-if="toast.onUndo"
            type="button"
            class="px-2.5 py-1 rounded-control bg-accent text-accent-ink text-xs font-semibold hover:opacity-90 transition-opacity"
            @click="handleUndo(toast)"
          >
            {{ toast.undoLabel || 'Urungkan' }}
          </button>
          <button
            type="button"
            class="p-1 text-white/70 hover:text-white"
            aria-label="Tutup pemberitahuan"
            @click="dismissToast(toast.id)"
          >
            <Icon name="lucide:x" class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

