<script setup lang="ts">
import type { FoodCatalogItem } from '~~/shared/types/kalori'

const { quickSearchOpen, openAddFoodModal } = useKaloriState()
const router = useRouter()

const query = ref('')
const inputRef = ref<HTMLInputElement | null>(null)
const foods = ref<FoodCatalogItem[]>([])

const quickPages = [
  { to: '/', label: 'Dasbor harian', icon: 'lucide:layout-dashboard' },
  { to: '/riwayat', label: 'Riwayat & pencarian', icon: 'lucide:history' },
  { to: '/makanan', label: 'Daftar makanan & minuman', icon: 'lucide:utensils' },
  { to: '/statistik', label: 'Statistik & peta panas', icon: 'lucide:bar-chart-3' },
  { to: '/berat', label: 'Catatan berat badan', icon: 'lucide:scale' },
  { to: '/pengaturan', label: 'Pengaturan & target', icon: 'lucide:settings' },
]

watch(quickSearchOpen, async (open) => {
  if (open) {
    query.value = ''
    try {
      const res = await $fetch<{ foods: FoodCatalogItem[] }>('/api/foods')
      foods.value = res.foods
    } catch {
      foods.value = []
    }
    await nextTick()
    inputRef.value?.focus()
  }
})

const matchedFoods = computed(() => {
  const q = query.value.trim().toLowerCase()
  const list = q ? foods.value.filter((f) => f.nama.toLowerCase().includes(q)) : foods.value
  return list.slice(0, 6)
})

const matchedPages = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return quickPages.slice(0, 5)
  return quickPages.filter((p) => p.label.toLowerCase().includes(q))
})

function pickFood(food: FoodCatalogItem) {
  quickSearchOpen.value = false
  openAddFoodModal({
    foodId: food.id,
    nama: food.nama,
    kategori: food.kategori,
    kaloriPerPorsi: food.kaloriPerPorsi,
    gulaG: food.gulaG,
    proteinG: food.proteinG,
    karboG: food.karboG,
    lemakG: food.lemakG,
  })
}

function goPage(to: string) {
  quickSearchOpen.value = false
  router.push(to)
}

function handleShortcut(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    quickSearchOpen.value = !quickSearchOpen.value
  } else if (e.key === 'Escape' && quickSearchOpen.value) {
    quickSearchOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleShortcut)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleShortcut)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="panel">
      <div
        v-if="quickSearchOpen"
        class="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 sm:pt-24"
        role="dialog"
        aria-modal="true"
        aria-label="Pencarian cepat"
        @click.self="quickSearchOpen = false"
      >
        <div class="panel-sheet w-full max-w-lg bg-surface text-ink rounded-card border border-line overflow-hidden">
          <div class="flex items-center gap-2.5 px-4 py-3 border-b border-line">
            <Icon name="lucide:search" class="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              placeholder="Cari item tersimpan atau buka halaman..."
              class="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
            <button
              type="button"
              class="text-xs text-ink-muted hover:text-ink px-2 py-1 rounded bg-canvas"
              @click="quickSearchOpen = false"
            >
              Esc
            </button>
          </div>

          <div class="max-h-80 overflow-y-auto p-2 space-y-3">
            <div v-if="matchedFoods.length > 0">
              <p class="px-2.5 py-1 text-xs font-medium text-ink-muted">Daftar pribadi Anda</p>
              <button
                v-for="food in matchedFoods"
                :key="food.id"
                type="button"
                class="w-full text-left px-3 py-2 rounded-control hover:bg-canvas flex items-center justify-between gap-2 transition-colors"
                @click="pickFood(food)"
              >
                <div class="min-w-0">
                  <p class="text-sm font-medium text-ink truncate">{{ food.nama }}</p>
                  <p class="text-xs text-ink-muted truncate">{{ food.porsiLabel }}</p>
                </div>
                <span class="text-xs font-semibold text-ink tabular-nums shrink-0">
                  {{ food.kaloriPerPorsi }} kkal
                </span>
              </button>
            </div>

            <div v-if="matchedPages.length > 0">
              <p class="px-2.5 py-1 text-xs font-medium text-ink-muted">Halaman</p>
              <button
                v-for="page in matchedPages"
                :key="page.to"
                type="button"
                class="w-full text-left px-3 py-2 rounded-control hover:bg-canvas flex items-center gap-2.5 text-sm text-ink transition-colors"
                @click="goPage(page.to)"
              >
                <Icon :name="page.icon" class="w-4 h-4 text-ink-muted" aria-hidden="true" />
                <span>{{ page.label }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
