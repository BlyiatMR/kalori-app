<script setup lang="ts">
import type { FoodCatalogItem } from '~~/shared/types/kalori'
import {
  CATEGORY_LABELS,
  formatNumberId,
  type ConsumptionCategoryKey,
} from '~~/shared/utils/calories'

const { dataVersion, bumpDataVersion, openAddFoodModal } = useKaloriState()
const { showToast } = useToast()

const search = ref('')
const onlyFavorites = ref(false)

const formOpen = ref(false)
const editingFood = ref<FoodCatalogItem | null>(null)
const saving = ref(false)
const formError = ref('')

const foodForm = reactive({
  nama: '',
  kategori: 'makanan' as ConsumptionCategoryKey,
  kaloriPerPorsi: '',
  porsiLabel: '1 porsi',
  gulaG: '',
  proteinG: '',
  karboG: '',
  lemakG: '',
  favorit: false,
})

const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined

const { data: foodsRes, pending } = await useAsyncData(
  'katalog-foods',
  () => $fetch<{ foods: FoodCatalogItem[] }>('/api/foods', { headers }),
  { watch: [dataVersion] },
)

const filteredFoods = computed(() => {
  const q = search.value.trim().toLowerCase()
  return (foodsRes.value?.foods ?? []).filter((f) => {
    if (onlyFavorites.value && !f.favorit) return false
    if (q && !f.nama.toLowerCase().includes(q)) return false
    return true
  })
})

function openCreateFood() {
  editingFood.value = null
  formError.value = ''
  foodForm.nama = ''
  foodForm.kategori = 'makanan'
  foodForm.kaloriPerPorsi = ''
  foodForm.porsiLabel = '1 porsi'
  foodForm.gulaG = ''
  foodForm.proteinG = ''
  foodForm.karboG = ''
  foodForm.lemakG = ''
  foodForm.favorit = false
  formOpen.value = true
}

function openEditFood(food: FoodCatalogItem) {
  editingFood.value = food
  formError.value = ''
  foodForm.nama = food.nama
  foodForm.kategori = food.kategori ?? 'makanan'
  foodForm.kaloriPerPorsi = String(food.kaloriPerPorsi)
  foodForm.porsiLabel = food.porsiLabel
  foodForm.gulaG = food.gulaG != null ? String(food.gulaG) : ''
  foodForm.proteinG = food.proteinG != null ? String(food.proteinG) : ''
  foodForm.karboG = food.karboG != null ? String(food.karboG) : ''
  foodForm.lemakG = food.lemakG != null ? String(food.lemakG) : ''
  foodForm.favorit = food.favorit
  formOpen.value = true
}

async function toggleFavorite(food: FoodCatalogItem) {
  try {
    await $fetch(`/api/foods/${food.id}`, {
      method: 'PATCH',
      body: { favorit: !food.favorit },
    })
    bumpDataVersion()
  } catch {
    showToast({ message: 'Gagal mengubah status favorit.', type: 'error' })
  }
}

async function handleSaveFood() {
  formError.value = ''
  const nama = foodForm.nama.trim()
  const kalori = Number(foodForm.kaloriPerPorsi)
  if (!nama) {
    formError.value = 'Nama makanan atau minuman wajib diisi.'
    return
  }
  if (!Number.isInteger(kalori) || kalori < 0 || kalori > 10000) {
    formError.value = 'Kalori harus bilangan bulat antara 0 dan 10.000.'
    return
  }

  const toOptNum = (s: string | number) => {
    const str = String(s ?? '').trim()
    if (!str) return null
    const n = Number(str)
    return Number.isFinite(n) && n >= 0 ? n : null
  }

  const payload = {
    nama,
    kategori: foodForm.kategori,
    kaloriPerPorsi: kalori,
    porsiLabel: foodForm.porsiLabel.trim() || '1 porsi',
    gulaG: toOptNum(foodForm.gulaG),
    proteinG: toOptNum(foodForm.proteinG),
    karboG: toOptNum(foodForm.karboG),
    lemakG: toOptNum(foodForm.lemakG),
    favorit: foodForm.favorit,
    perkiraan: false,
  }

  saving.value = true
  try {
    if (editingFood.value) {
      await $fetch(`/api/foods/${editingFood.value.id}`, {
        method: 'PATCH',
        body: payload,
      })
      showToast({ message: 'Item diperbarui.', type: 'success' })
    } else {
      await $fetch('/api/foods', {
        method: 'POST',
        body: payload,
      })
      showToast({ message: 'Item ditambahkan ke daftar Anda.', type: 'success' })
    }
    formOpen.value = false
    bumpDataVersion()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    formError.value = fetchErr?.data?.message || 'Gagal menyimpan item.'
  } finally {
    saving.value = false
  }
}

async function handleDeleteFood(food: FoodCatalogItem) {
  try {
    await $fetch(`/api/foods/${food.id}`, { method: 'DELETE' })
    bumpDataVersion()
    showToast({ message: `${food.nama} dihapus dari daftar Anda.`, type: 'info' })
  } catch {
    showToast({ message: 'Gagal menghapus item.', type: 'error' })
  }
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-ink tracking-tight">Daftar makanan & minuman</h1>
        <p class="text-sm text-ink-muted mt-0.5">
          Simpan makanan dan minuman yang Anda masukkan sendiri agar mudah dicatat berulang kali.
        </p>
      </div>

      <button
        type="button"
        class="px-5 py-2.5 rounded-pill bg-hero text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
        @click="openCreateFood"
      >
        <Icon name="lucide:plus" class="w-4 h-4" aria-hidden="true" />
        <span>Tambah item baru</span>
      </button>
    </header>

    <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
      <input
        v-model="search"
        type="search"
        placeholder="Cari makanan atau minuman Anda..."
        aria-label="Cari di daftar pribadi"
        class="flex-1 rounded-control border border-line bg-surface px-3.5 py-2.5 text-sm text-ink"
      />

      <button
        type="button"
        class="px-4 py-2.5 rounded-control border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
        :class="
          onlyFavorites
            ? 'bg-hero text-white border-hero'
            : 'bg-surface text-ink border-line hover:bg-surface-soft'
        "
        @click="onlyFavorites = !onlyFavorites"
      >
        <Icon name="lucide:star" class="w-4 h-4" aria-hidden="true" />
        <span>Favorit saja</span>
      </button>
    </div>

    <div v-if="pending && !foodsRes" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      <div v-for="n in 3" :key="n" class="h-28 rounded-card bg-surface animate-pulse" />
    </div>

    <div
      v-else-if="filteredFoods.length === 0"
      class="bg-surface rounded-card p-8 text-center border border-line/60 space-y-3"
    >
      <p class="text-sm text-ink-muted">
        Belum ada makanan atau minuman tersimpan. Tambahkan item yang sering Anda konsumsi agar cepat dicatat ulang.
      </p>
      <button
        type="button"
        class="px-4 py-2 rounded-pill bg-hero text-white text-xs font-semibold inline-flex items-center gap-1.5"
        @click="openCreateFood"
      >
        <Icon name="lucide:plus" class="w-3.5 h-3.5" aria-hidden="true" />
        <span>Tambah makanan atau minuman</span>
      </button>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      <article
        v-for="food in filteredFoods"
        :key="food.id"
        class="bg-surface rounded-card p-4 border border-line/60 flex flex-col justify-between gap-3"
      >
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold text-ink truncate">{{ food.nama }}</h2>
              <span class="text-[11px] px-1.5 py-0.5 rounded bg-surface-soft text-ink-muted shrink-0">
                {{ CATEGORY_LABELS[food.kategori] || 'Makanan' }}
              </span>
            </div>
            <p class="text-xs text-ink-muted mt-0.5">{{ food.porsiLabel }}</p>
          </div>

          <button
            type="button"
            class="p-1.5 rounded-control transition-colors"
            :class="food.favorit ? 'text-accent' : 'text-ink-muted hover:text-ink'"
            :aria-label="food.favorit ? `Hapus ${food.nama} dari favorit` : `Jadikan ${food.nama} favorit`"
            @click="toggleFavorite(food)"
          >
            <Icon name="lucide:star" class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div class="flex items-center justify-between gap-2 text-xs text-ink-muted">
          <span class="text-base font-bold text-ink tabular-nums">
            {{ formatNumberId(food.kaloriPerPorsi) }} kkal
          </span>
          <span v-if="food.gulaG != null" class="tabular-nums">
            Gula {{ food.gulaG }} g
          </span>
        </div>

        <div class="pt-2 border-t border-line/60 flex items-center justify-between gap-2">
          <button
            type="button"
            class="px-3 py-1.5 rounded-pill bg-surface-soft text-ink text-xs font-semibold hover:bg-accent/30 transition-colors"
            @click="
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
            "
          >
            Catat sekarang
          </button>

          <div class="flex items-center gap-1">
            <button
              type="button"
              class="p-1.5 rounded-control text-ink-muted hover:text-ink hover:bg-canvas"
              :aria-label="`Ubah ${food.nama}`"
              @click="openEditFood(food)"
            >
              <Icon name="lucide:pencil" class="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              class="p-1.5 rounded-control text-ink-muted hover:text-danger hover:bg-danger/10"
              :aria-label="`Hapus ${food.nama}`"
              @click="handleDeleteFood(food)"
            >
              <Icon name="lucide:trash-2" class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    </div>

    <Teleport to="body">
      <Transition name="panel">
        <div
          v-if="formOpen"
          class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Form makanan atau minuman"
          @click.self="formOpen = false"
        >
          <div class="panel-sheet w-full sm:max-w-md bg-surface text-ink rounded-t-card sm:rounded-card p-6 border border-line">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-bold text-ink">
                {{ editingFood ? 'Ubah item' : 'Tambah makanan / minuman' }}
              </h2>
              <button
                type="button"
                class="p-1.5 rounded-control text-ink-muted hover:text-ink"
                aria-label="Tutup form"
                @click="formOpen = false"
              >
                <Icon name="lucide:x" class="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form class="mt-4 space-y-3" @submit.prevent="handleSaveFood">
              <div class="grid grid-cols-2 gap-1.5 p-1 rounded-control bg-canvas">
                <button
                  type="button"
                  class="py-1.5 rounded-control text-xs font-semibold"
                  :class="foodForm.kategori === 'makanan' ? 'bg-hero text-white' : 'text-ink-muted'"
                  @click="foodForm.kategori = 'makanan'"
                >
                  Makanan
                </button>
                <button
                  type="button"
                  class="py-1.5 rounded-control text-xs font-semibold"
                  :class="foodForm.kategori === 'minuman' ? 'bg-hero text-white' : 'text-ink-muted'"
                  @click="foodForm.kategori = 'minuman'"
                >
                  Minuman
                </button>
              </div>

              <div>
                <label for="cat-nama" class="block text-xs font-medium text-ink mb-1">Nama</label>
                <input
                  id="cat-nama"
                  v-model="foodForm.nama"
                  type="text"
                  maxlength="80"
                  placeholder="Contoh: Susu tinggi protein"
                  class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
                />
              </div>

              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label for="cat-kalori" class="block text-xs font-medium text-ink mb-1">Kalori</label>
                  <input
                    id="cat-kalori"
                    v-model="foodForm.kaloriPerPorsi"
                    type="number"
                    min="0"
                    max="10000"
                    class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
                  />
                </div>
                <div>
                  <label for="cat-gula" class="block text-xs font-medium text-ink mb-1">Gula (g)</label>
                  <input
                    id="cat-gula"
                    v-model="foodForm.gulaG"
                    type="number"
                    min="0"
                    max="500"
                    step="0.5"
                    class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
                  />
                </div>
                <div>
                  <label for="cat-porsi" class="block text-xs font-medium text-ink mb-1">Porsi</label>
                  <input
                    id="cat-porsi"
                    v-model="foodForm.porsiLabel"
                    type="text"
                    maxlength="60"
                    placeholder="1 gelas"
                    class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
                  />
                </div>
              </div>

              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label for="cat-p" class="block text-xs text-ink-muted mb-1">Protein (g)</label>
                  <input
                    id="cat-p"
                    v-model="foodForm.proteinG"
                    type="number"
                    min="0"
                    step="0.1"
                    class="w-full rounded-control border border-line bg-canvas px-2.5 py-2 text-sm text-ink tabular-nums"
                  />
                </div>
                <div>
                  <label for="cat-k" class="block text-xs text-ink-muted mb-1">Karbo (g)</label>
                  <input
                    id="cat-k"
                    v-model="foodForm.karboG"
                    type="number"
                    min="0"
                    step="0.1"
                    class="w-full rounded-control border border-line bg-canvas px-2.5 py-2 text-sm text-ink tabular-nums"
                  />
                </div>
                <div>
                  <label for="cat-l" class="block text-xs text-ink-muted mb-1">Lemak (g)</label>
                  <input
                    id="cat-l"
                    v-model="foodForm.lemakG"
                    type="number"
                    min="0"
                    step="0.1"
                    class="w-full rounded-control border border-line bg-canvas px-2.5 py-2 text-sm text-ink tabular-nums"
                  />
                </div>
              </div>

              <label class="flex items-center gap-2 text-xs text-ink pt-1">
                <input v-model="foodForm.favorit" type="checkbox" class="rounded border-line" />
                <span>Tandai sebagai favorit untuk Tambah cepat</span>
              </label>

              <p v-if="formError" role="alert" class="text-xs text-danger font-medium">
                {{ formError }}
              </p>

              <div class="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  class="px-4 py-2 rounded-pill text-xs font-medium text-ink-muted hover:bg-canvas"
                  @click="formOpen = false"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  :disabled="saving"
                  class="px-5 py-2 rounded-pill bg-hero text-white text-xs font-semibold disabled:opacity-60"
                >
                  {{ saving ? 'Menyimpan...' : 'Simpan item' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
