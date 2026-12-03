<script setup lang="ts">
const { isOnline, queue, syncing, syncQueue } = useOfflineQueue()
const { bumpDataVersion } = useKaloriState()
const { showToast } = useToast()

async function handleManualSync() {
  const synced = await syncQueue()
  if (synced > 0) {
    bumpDataVersion()
    showToast({ message: `${synced} catatan offline berhasil disinkronkan.`, type: 'success' })
  }
}
</script>

<template>
  <div class="min-h-screen flex bg-canvas text-ink">
    <AppSidebar />

    <div class="flex-1 min-w-0 flex flex-col pb-20 md:pb-8">
      <div
        v-if="!isOnline || queue.length > 0"
        class="mx-4 sm:mx-6 mt-4 rounded-control bg-surface-soft border border-line px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
      >
        <div class="flex items-center gap-2 text-ink">
          <Icon
            :name="isOnline ? 'lucide:cloud-upload' : 'lucide:wifi-off'"
            class="w-4 h-4 text-ink-muted shrink-0"
            aria-hidden="true"
          />
          <span v-if="!isOnline">
            Sedang offline. Catatan baru tetap tersimpan di perangkat ({{ queue.length }} antrean).
          </span>
          <span v-else>
            Ada {{ queue.length }} catatan offline menunggu sinkronisasi.
          </span>
        </div>

        <button
          v-if="isOnline && queue.length > 0"
          type="button"
          :disabled="syncing"
          class="px-3 py-1.5 rounded-pill bg-hero text-white text-xs font-semibold shrink-0 disabled:opacity-60"
          @click="handleManualSync"
        >
          {{ syncing ? 'Menyinkronkan...' : 'Sinkronkan' }}
        </button>
      </div>

      <main class="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
        <slot />
      </main>
    </div>

    <AppMobileNav />
    <FoodLogForm />
    <AuthModal />
    <QuickSearchModal />
    <ToastStack />
  </div>
</template>

