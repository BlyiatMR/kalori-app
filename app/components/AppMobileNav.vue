<script setup lang="ts">
const route = useRoute()
const { openAddFoodModal } = useKaloriState()
const moreOpen = ref(false)

const moreItems = [
  { to: '/makanan', label: 'Katalog makanan', icon: 'lucide:utensils' },
  { to: '/berat', label: 'Catatan berat', icon: 'lucide:scale' },
  { to: '/pengaturan', label: 'Pengaturan', icon: 'lucide:settings' },
]

watch(
  () => route.path,
  () => {
    moreOpen.value = false
  },
)
</script>

<template>
  <div class="md:hidden">
    <Transition name="panel">
      <div
        v-if="moreOpen"
        class="fixed inset-0 z-40 bg-black/45 flex items-end"
        @click.self="moreOpen = false"
      >
        <div class="panel-sheet w-full bg-surface rounded-t-card p-5 border-t border-line space-y-2">
          <div class="flex items-center justify-between pb-2">
            <h2 class="text-sm font-semibold text-ink">Menu lainnya</h2>
            <button
              type="button"
              class="p-1.5 rounded-control text-ink-muted hover:text-ink"
              aria-label="Tutup menu lainnya"
              @click="moreOpen = false"
            >
              <Icon name="lucide:x" class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <NuxtLink
            v-for="item in moreItems"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-3 px-3.5 py-3 rounded-control text-sm font-medium transition-colors"
            :class="route.path === item.to ? 'bg-surface-soft text-ink' : 'text-ink-muted hover:bg-canvas'"
          >
            <Icon :name="item.icon" class="w-4 h-4" aria-hidden="true" />
            <span>{{ item.label }}</span>
          </NuxtLink>
        </div>
      </div>
    </Transition>

    <nav
      class="fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-line px-2 py-1.5 flex items-center justify-around"
      aria-label="Navigasi seluler"
    >
      <NuxtLink
        to="/"
        class="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-control text-[11px] font-medium"
        :class="route.path === '/' ? 'text-ink font-semibold' : 'text-ink-muted'"
      >
        <Icon name="lucide:layout-dashboard" class="w-5 h-5" aria-hidden="true" />
        <span>Dasbor</span>
      </NuxtLink>

      <NuxtLink
        to="/riwayat"
        class="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-control text-[11px] font-medium"
        :class="route.path === '/riwayat' ? 'text-ink font-semibold' : 'text-ink-muted'"
      >
        <Icon name="lucide:history" class="w-5 h-5" aria-hidden="true" />
        <span>Riwayat</span>
      </NuxtLink>

      <button
        type="button"
        class="px-4 py-2.5 rounded-pill bg-hero text-white text-xs font-semibold inline-flex items-center gap-1.5"
        aria-label="Tambah makanan"
        @click="openAddFoodModal()"
      >
        <Icon name="lucide:plus" class="w-4 h-4" aria-hidden="true" />
        <span>Catat</span>
      </button>

      <NuxtLink
        to="/statistik"
        class="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-control text-[11px] font-medium"
        :class="route.path === '/statistik' ? 'text-ink font-semibold' : 'text-ink-muted'"
      >
        <Icon name="lucide:bar-chart-3" class="w-5 h-5" aria-hidden="true" />
        <span>Statistik</span>
      </NuxtLink>

      <button
        type="button"
        class="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-control text-[11px] font-medium"
        :class="
          ['/makanan', '/berat', '/pengaturan'].includes(route.path)
            ? 'text-ink font-semibold'
            : 'text-ink-muted'
        "
        aria-label="Buka menu lainnya"
        @click="moreOpen = true"
      >
        <Icon name="lucide:menu" class="w-5 h-5" aria-hidden="true" />
        <span>Lainnya</span>
      </button>
    </nav>
  </div>
</template>

