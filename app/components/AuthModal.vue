<script setup lang="ts">
const { user, authModalOpen, logout } = useAuthUser()
const { bumpDataVersion, latestTip } = useKaloriState()
const { showToast } = useToast()

async function handleLogout() {
  await logout()
  latestTip.value = null
  bumpDataVersion()
  showToast({ message: 'Anda telah keluar.', type: 'info' })
}
</script>

<template>
  <Teleport to="body">
    <Transition name="panel">
      <div
        v-if="authModalOpen && user"
        class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Kelola akun"
        @click.self="authModalOpen = false"
      >
        <div class="panel-sheet w-full sm:max-w-md bg-surface text-ink rounded-t-card sm:rounded-card p-6 border border-line">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-lg font-bold text-ink">Akun pengguna</h2>
            <button
              type="button"
              class="p-2 rounded-control text-ink-muted hover:text-ink"
              aria-label="Tutup dialog akun"
              @click="authModalOpen = false"
            >
              <Icon name="lucide:x" class="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div class="mt-4 space-y-4">
            <div class="rounded-control bg-surface-soft p-4">
              <p class="text-sm font-semibold text-ink">{{ user.nama }}</p>
              <p class="text-xs text-ink-muted mt-0.5">{{ user.email }}</p>
              <p class="text-xs text-ink-muted mt-2">
                Target air: {{ user.targetAirGelas }} gelas/hari, batas gula: {{ user.targetGulaG }} g/hari.
              </p>
            </div>

            <div class="flex items-center justify-between gap-2">
              <button
                type="button"
                class="px-4 py-2.5 rounded-pill border border-line text-sm font-medium text-ink hover:bg-canvas transition-colors"
                @click="handleLogout"
              >
                Keluar / ganti akun
              </button>
              <button
                type="button"
                class="px-4 py-2.5 rounded-pill bg-hero text-white text-sm font-semibold"
                @click="authModalOpen = false"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
