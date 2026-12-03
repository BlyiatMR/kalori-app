<script setup lang="ts">
const route = useRoute()
const { user, authModalOpen } = useAuthUser()
const { quickSearchOpen } = useKaloriState()

const navItems = [
  { to: '/', label: 'Dasbor', icon: 'lucide:layout-dashboard' },
  { to: '/riwayat', label: 'Riwayat', icon: 'lucide:history' },
  { to: '/makanan', label: 'Makanan', icon: 'lucide:utensils' },
  { to: '/statistik', label: 'Statistik', icon: 'lucide:bar-chart-3' },
  { to: '/berat', label: 'Berat', icon: 'lucide:scale' },
]

const initials = computed(() => {
  const name = user.value?.nama || 'Pengguna'
  return name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
})
</script>

<template>
  <aside
    class="hidden md:flex md:flex-col md:w-64 md:shrink-0 bg-sidebar text-white p-4 justify-between min-h-screen sticky top-0 h-screen"
    aria-label="Navigasi utama"
  >
    <div class="space-y-5">
      <NuxtLink to="/" class="flex items-center gap-2.5 px-2 py-1.5 rounded-control">
        <div class="w-8 h-8 rounded-control bg-accent text-accent-ink flex items-center justify-center font-bold text-sm">
          K
        </div>
        <span class="text-lg font-bold tracking-tight">Kalori</span>
      </NuxtLink>

      <button
        type="button"
        class="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-control bg-sidebar-elevated text-white/75 hover:text-white text-sm transition-colors"
        aria-label="Cari makanan atau halaman"
        @click="quickSearchOpen = true"
      >
        <span class="flex items-center gap-2 truncate">
          <Icon name="lucide:search" class="w-4 h-4 shrink-0" aria-hidden="true" />
          <span class="truncate">Cari makanan...</span>
        </span>
        <kbd class="text-[11px] px-1.5 py-0.5 rounded bg-black/25 text-white/70 font-sans shrink-0">
          Ctrl K
        </kbd>
      </button>

      <nav class="space-y-1" aria-label="Menu utama">
        <p class="px-3 pb-1 text-xs font-medium text-white/45">Navigasi</p>
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 px-3 py-2.5 rounded-control text-sm font-medium transition-colors"
          :class="
            route.path === item.to
              ? 'bg-sidebar-elevated text-white'
              : 'text-white/70 hover:text-white hover:bg-sidebar-elevated/60'
          "
        >
          <Icon
            :name="item.icon"
            class="w-4 h-4 shrink-0"
            :class="route.path === item.to ? 'text-accent' : ''"
            aria-hidden="true"
          />
          <span>{{ item.label }}</span>
        </NuxtLink>
      </nav>
    </div>

    <div class="space-y-3 pt-4 border-t border-white/10">
      <NuxtLink
        to="/pengaturan"
        class="flex items-center gap-3 px-3 py-2.5 rounded-control text-sm font-medium transition-colors"
        :class="
          route.path === '/pengaturan'
            ? 'bg-sidebar-elevated text-white'
            : 'text-white/70 hover:text-white hover:bg-sidebar-elevated/60'
        "
      >
        <Icon
          name="lucide:settings"
          class="w-4 h-4 shrink-0"
          :class="route.path === '/pengaturan' ? 'text-accent' : ''"
          aria-hidden="true"
        />
        <span>Pengaturan</span>
      </NuxtLink>

      <button
        type="button"
        class="w-full flex items-center gap-3 px-2.5 py-2 rounded-control hover:bg-sidebar-elevated/70 transition-colors text-left"
        aria-label="Kelola akun pengguna"
        @click="authModalOpen = true"
      >
        <div
          class="w-9 h-9 rounded-full bg-accent text-accent-ink font-bold text-xs flex items-center justify-center shrink-0"
        >
          {{ initials }}
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold text-white truncate">
            {{ user?.nama || 'Masuk akun' }}
          </p>
          <p class="text-xs text-white/55 truncate">
            {{ user?.email || 'Ketuk untuk masuk' }}
          </p>
        </div>
        <Icon name="lucide:chevrons-up-down" class="w-4 h-4 text-white/50 shrink-0" aria-hidden="true" />
      </button>
    </div>
  </aside>
</template>

