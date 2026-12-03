<script setup lang="ts">
const { user, fetchCurrentUser } = useAuthUser()
const { isOnline, loadQueue, syncQueue } = useOfflineQueue()
const { bumpDataVersion, selectedDate, getTodayForUser } = useKaloriState()
const { showToast } = useToast()

const { data: initialUser } = await useAsyncData('auth-me-init', () => fetchCurrentUser())

watch(
  initialUser,
  (val) => {
    if (val) {
      selectedDate.value = getTodayForUser()
    }
  },
  { immediate: true },
)

onMounted(async () => {
  loadQueue()
  isOnline.value = navigator.onLine

  const onOnline = async () => {
    isOnline.value = true
    const count = await syncQueue()
    if (count > 0) {
      bumpDataVersion()
      showToast({
        message: `${count} catatan offline telah disinkronkan.`,
        type: 'success',
      })
    }
  }
  const onOffline = () => {
    isOnline.value = false
  }

  window.addEventListener('online', onOnline)
  window.addEventListener('offline', onOffline)

  if (navigator.onLine && user.value) {
    const synced = await syncQueue()
    if (synced > 0) {
      bumpDataVersion()
    }
  }

  if ('serviceWorker' in navigator) {
    if (import.meta.dev) {
      // Pastikan mode dev tidak terganggu cache Service Worker lama
      navigator.serviceWorker.getRegistrations().then((regs) => {
        for (const reg of regs) {
          reg.unregister().catch(() => undefined)
        }
      })
      if ('caches' in window) {
        caches.keys().then((keys) => {
          for (const key of keys) {
            caches.delete(key).catch(() => undefined)
          }
        })
      }
    } else {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Service worker opsional pada lingkungan yang memblokir SW
      })
    }
  }

  onBeforeUnmount(() => {
    window.removeEventListener('online', onOnline)
    window.removeEventListener('offline', onOffline)
  })
})
</script>

<template>
  <NuxtLayout v-if="user">
    <NuxtPage />
  </NuxtLayout>
  <div v-else>
    <OnboardingScreen />
    <ToastStack />
  </div>
</template>
