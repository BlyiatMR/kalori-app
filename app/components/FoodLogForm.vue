<script setup lang="ts">
import type {
  FoodCatalogItem,
  FoodEntryItem,
  RecentFoodItem,
} from '~~/shared/types/kalori'
import {
  CATEGORY_LABELS,
  MEAL_LABELS,
  scaleNutritionByPortion,
  type ConsumptionCategoryKey,
  type MealTypeKey,
} from '~~/shared/utils/calories'
import { formatTimeInTimeZone } from '~~/shared/utils/dates'

const {
  activeTimeZone,
  selectedDate,
  foodModalOpen,
  editingEntry,
  modalPrefill,
  latestTip,
  closeFoodModal,
  bumpDataVersion,
} = useKaloriState()

const { showToast } = useToast()
const { isOnline, enqueueDraft } = useOfflineQueue()

const nameInputRef = ref<HTMLInputElement | null>(null)
const submitting = ref(false)
const errorMessage = ref('')
const showMacroFields = ref(false)
const autocompleteOpen = ref(false)
const saveToMyList = ref(false)

const form = reactive({
  foodId: null as number | null,
  nama: '',
  kategori: 'makanan' as ConsumptionCategoryKey,
  kaloriPerPorsi: '',
  gulaPerPorsi: '',
  porsi: '1',
  jenisMakan: 'sarapan' as MealTypeKey,
  tanggal: '',
  waktu: '',
  proteinPerPorsi: '',
  karboPerPorsi: '',
  lemakPerPorsi: '',
})

const catalogFoods = ref<FoodCatalogItem[]>([])
const recentFoods = ref<RecentFoodItem[]>([])

async function loadFoodSuggestions() {
  try {
    const res = await $fetch<{ foods: FoodCatalogItem[]; recent: RecentFoodItem[] }>('/api/foods')
    catalogFoods.value = res.foods
    recentFoods.value = res.recent
  } catch {
    // Offline fallback
  }
}

function defaultMealForTime(timeStr: string): MealTypeKey {
  const hour = Number(timeStr.slice(0, 2))
  if (hour >= 4 && hour < 11) return 'sarapan'
  if (hour >= 11 && hour < 16) return 'makan_siang'
  if (hour >= 16 && hour < 21) return 'makan_malam'
  return 'camilan'
}

function resetFormForOpen() {
  errorMessage.value = ''
  saveToMyList.value = false
  const nowTime = formatTimeInTimeZone(new Date(), activeTimeZone.value)

  if (editingEntry.value) {
    const e = editingEntry.value
    const safePortion = e.porsi > 0 ? e.porsi : 1
    form.foodId = e.foodId
    form.nama = e.nama
    form.kategori = e.kategori ?? 'makanan'
    form.kaloriPerPorsi = String(Math.round(e.kalori / safePortion))
    form.gulaPerPorsi = e.gulaG != null ? String(Math.round((e.gulaG / safePortion) * 10) / 10) : ''
    form.porsi = String(safePortion)
    form.jenisMakan = e.jenisMakan
    form.tanggal = e.tanggal
    form.waktu = e.waktu
    form.proteinPerPorsi = e.proteinG != null ? String(Math.round((e.proteinG / safePortion) * 10) / 10) : ''
    form.karboPerPorsi = e.karboG != null ? String(Math.round((e.karboG / safePortion) * 10) / 10) : ''
    form.lemakPerPorsi = e.lemakG != null ? String(Math.round((e.lemakG / safePortion) * 10) / 10) : ''
    showMacroFields.value = e.proteinG != null || e.karboG != null || e.lemakG != null
    return
  }

  const pre = modalPrefill.value
  form.foodId = pre?.foodId ?? null
  form.nama = pre?.nama ?? ''
  form.kategori = pre?.kategori ?? 'makanan'
  form.kaloriPerPorsi = pre?.kaloriPerPorsi != null ? String(pre.kaloriPerPorsi) : ''
  form.gulaPerPorsi = pre?.gulaG != null ? String(pre.gulaG) : ''
  form.porsi = pre?.porsi != null ? String(pre.porsi) : '1'
  form.jenisMakan = pre?.jenisMakan ?? defaultMealForTime(nowTime)
  form.tanggal = selectedDate.value
  form.waktu = nowTime
  form.proteinPerPorsi = pre?.proteinG != null ? String(pre.proteinG) : ''
  form.karboPerPorsi = pre?.karboG != null ? String(pre.karboG) : ''
  form.lemakPerPorsi = pre?.lemakG != null ? String(pre.lemakG) : ''
  showMacroFields.value = false
}

watch(foodModalOpen, async (open) => {
  if (open) {
    resetFormForOpen()
    loadFoodSuggestions()
    await nextTick()
    nameInputRef.value?.focus()
  } else {
    autocompleteOpen.value = false
  }
})

const parsedPortion = computed(() => {
  const num = Number(String(form.porsi ?? '1').replace(',', '.'))
  return Number.isFinite(num) && num > 0 ? num : 1
})

const previewNutrition = computed(() => {
  const calStr = String(form.kaloriPerPorsi ?? '').trim()
  const baseCal = Number(calStr)
  if (!Number.isFinite(baseCal) || calStr === '') {
    return null
  }
  const toNumOrNull = (val: string | number) => {
    const str = String(val ?? '').trim()
    if (!str) return null
    const n = Number(str.replace(',', '.'))
    return Number.isFinite(n) && n >= 0 ? n : null
  }
  return scaleNutritionByPortion(
    {
      kaloriPerPorsi: baseCal,
      gulaG: toNumOrNull(form.gulaPerPorsi),
      proteinG: toNumOrNull(form.proteinPerPorsi),
      karboG: toNumOrNull(form.karboPerPorsi),
      lemakG: toNumOrNull(form.lemakPerPorsi),
    },
    parsedPortion.value,
  )
})

interface SuggestionItem {
  key: string
  foodId: number | null
  nama: string
  kategori: ConsumptionCategoryKey
  kaloriPerPorsi: number
  porsiLabel: string
  gulaG: number | null
  proteinG: number | null
  karboG: number | null
  lemakG: number | null
}

const suggestions = computed<SuggestionItem[]>(() => {
  const q = form.nama.trim().toLowerCase()
  const recentMapped: SuggestionItem[] = recentFoods.value
    .filter((r) => !q || r.nama.toLowerCase().includes(q))
    .slice(0, 5)
    .map((r) => ({
      key: `recent-${r.kategori}-${r.nama}`,
      foodId: r.foodId,
      nama: r.nama,
      kategori: r.kategori ?? 'makanan',
      kaloriPerPorsi: r.kaloriPerPorsi,
      porsiLabel: 'Pernah dicatat',
      gulaG: r.gulaG,
      proteinG: r.proteinG,
      karboG: r.karboG,
      lemakG: r.lemakG,
    }))

  const recentNames = new Set(recentMapped.map((r) => r.nama.toLowerCase()))

  const catalogMapped: SuggestionItem[] = catalogFoods.value
    .filter((f) => (!q || f.nama.toLowerCase().includes(q)) && !recentNames.has(f.nama.toLowerCase()))
    .slice(0, 6)
    .map((f) => ({
      key: `food-${f.id}`,
      foodId: f.id,
      nama: f.nama,
      kategori: f.kategori ?? 'makanan',
      kaloriPerPorsi: f.kaloriPerPorsi,
      porsiLabel: f.porsiLabel,
      gulaG: f.gulaG,
      proteinG: f.proteinG,
      karboG: f.karboG,
      lemakG: f.lemakG,
    }))

  return [...recentMapped, ...catalogMapped].slice(0, 8)
})

function applySuggestion(item: SuggestionItem) {
  form.foodId = item.foodId
  form.nama = item.nama
  form.kategori = item.kategori
  form.kaloriPerPorsi = String(item.kaloriPerPorsi)
  form.gulaPerPorsi = item.gulaG != null ? String(item.gulaG) : ''
  form.proteinPerPorsi = item.proteinG != null ? String(item.proteinG) : ''
  form.karboPerPorsi = item.karboG != null ? String(item.karboG) : ''
  form.lemakPerPorsi = item.lemakG != null ? String(item.lemakG) : ''
  autocompleteOpen.value = false
}

const quickPortions = ['0.5', '1', '1.5', '2']
const mealEntriesList = Object.entries(MEAL_LABELS) as Array<[MealTypeKey, string]>
const categoryList = Object.entries(CATEGORY_LABELS) as Array<[ConsumptionCategoryKey, string]>

async function handleSubmit() {
  errorMessage.value = ''
  const trimmedName = form.nama.trim()
  if (!trimmedName) {
    errorMessage.value = 'Nama makanan atau minuman wajib diisi.'
    return
  }
  if (trimmedName.length > 80) {
    errorMessage.value = 'Nama maksimal 80 karakter.'
    return
  }

  const calStr = String(form.kaloriPerPorsi ?? '').trim()
  const baseCal = Number(calStr)
  if (!Number.isFinite(baseCal) || calStr === '' || baseCal < 0 || baseCal > 10000) {
    errorMessage.value = 'Kalori harus berupa angka antara 0 dan 10.000.'
    return
  }

  const scaled = previewNutrition.value
  if (!scaled || scaled.kalori < 0 || scaled.kalori > 10000) {
    errorMessage.value = 'Total kalori harus antara 0 dan 10.000 kkal.'
    return
  }

  if (scaled.gulaG != null && (scaled.gulaG < 0 || scaled.gulaG > 500)) {
    errorMessage.value = 'Gula harus antara 0 dan 500 gram.'
    return
  }

  const payload = {
    foodId: form.foodId,
    nama: trimmedName,
    kategori: form.kategori,
    kalori: scaled.kalori,
    porsi: parsedPortion.value,
    jenisMakan: form.jenisMakan,
    tanggal: form.tanggal,
    waktu: form.waktu || '12:00',
    gulaG: scaled.gulaG,
    proteinG: scaled.proteinG,
    karboG: scaled.karboG,
    lemakG: scaled.lemakG,
  }

  submitting.value = true
  try {
    if (!editingEntry.value && !isOnline.value) {
      enqueueDraft(payload)
      closeFoodModal()
      showToast({
        message: 'Tersimpan sementara di perangkat. Akan disinkronkan saat online.',
        type: 'info',
      })
      return
    }

    if (editingEntry.value) {
      await $fetch<{ entry: FoodEntryItem }>(`/api/entries/${editingEntry.value.id}`, {
        method: 'PATCH',
        body: payload,
        timeout: 15000,
      })
      showToast({ message: 'Perubahan tersimpan.', type: 'success' })
    } else {
      const toOptFloat = (val: string | number) => {
        const str = String(val ?? '').trim()
        return str ? Number(str.replace(',', '.')) : null
      }
      const res = await $fetch<{
        entry: FoodEntryItem
        tip?: { judul: string; pesan: string }
      }>('/api/entries', {
        method: 'POST',
        timeout: 15000,
        body: {
          ...payload,
          ...(saveToMyList.value && !form.foodId
            ? {
                saveToMyList: true,
                kaloriPerPorsiBase: Math.round(baseCal),
                gulaPerPorsiBase: toOptFloat(form.gulaPerPorsi),
                proteinPerPorsiBase: toOptFloat(form.proteinPerPorsi),
                karboPerPorsiBase: toOptFloat(form.karboPerPorsi),
                lemakPerPorsiBase: toOptFloat(form.lemakPerPorsi),
              }
            : {}),
        },
      })

      if (res.tip) {
        latestTip.value = res.tip
      }
      showToast({
        message: res.tip ? `${res.tip.judul}. ${res.tip.pesan}` : 'Tersimpan.',
        type: 'success',
        durationMs: 6000,
      })
    }

    bumpDataVersion()
    closeFoodModal()
  } catch (err: unknown) {
    if (!editingEntry.value && import.meta.client && !navigator.onLine) {
      enqueueDraft(payload)
      closeFoodModal()
      showToast({
        message: 'Koneksi terputus. Entri disimpan lokal untuk sinkronisasi otomatis.',
        type: 'info',
      })
      return
    }
    const fetchErr = err as { data?: { message?: string } }
    errorMessage.value =
      fetchErr?.data?.message || 'Gagal menyimpan catatan. Periksa isian lalu coba lagi.'
  } finally {
    submitting.value = false
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && foodModalOpen.value) {
    closeFoodModal()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="panel">
      <div
        v-if="foodModalOpen"
        class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        :aria-label="editingEntry ? 'Ubah catatan konsumsi' : 'Catat makanan atau minuman'"
        @click.self="closeFoodModal"
      >
        <div
          class="panel-sheet w-full sm:max-w-lg bg-surface text-ink rounded-t-card sm:rounded-card p-5 sm:p-6 max-h-[92vh] overflow-y-auto border border-line"
        >
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-lg font-bold text-ink">
              {{ editingEntry ? 'Ubah catatan' : 'Catat makanan & minuman' }}
            </h2>
            <button
              type="button"
              class="p-2 rounded-control text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
              aria-label="Tutup form catat"
              @click="closeFoodModal"
            >
              <Icon name="lucide:x" class="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <form class="mt-4 space-y-4" @submit.prevent="handleSubmit">
            <div class="grid grid-cols-2 gap-1.5 p-1 rounded-control bg-canvas">
              <button
                v-for="[catKey, catLabel] in categoryList"
                :key="catKey"
                type="button"
                class="py-1.5 rounded-control text-xs font-semibold transition-colors"
                :class="form.kategori === catKey ? 'bg-hero text-white' : 'text-ink-muted hover:text-ink'"
                @click="form.kategori = catKey"
              >
                {{ catLabel }}
              </button>
            </div>

            <div class="relative">
              <label for="food-name-input" class="block text-sm font-medium text-ink mb-1.5">
                Nama {{ form.kategori === 'minuman' ? 'minuman' : 'makanan' }}
              </label>
              <input
                id="food-name-input"
                ref="nameInputRef"
                v-model="form.nama"
                type="text"
                maxlength="80"
                autocomplete="off"
                :placeholder="
                  form.kategori === 'minuman'
                    ? 'Contoh: Es teh manis, Susu full cream, Jus alpukat'
                    : 'Contoh: Nasi putih, Telur dadar, Roti gandum'
                "
                class="w-full rounded-control border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent"
                @focus="autocompleteOpen = true"
                @input="autocompleteOpen = true"
              />

              <div
                v-if="autocompleteOpen && suggestions.length > 0"
                class="absolute left-0 right-0 mt-1.5 bg-surface border border-line rounded-control max-h-56 overflow-y-auto z-20"
              >
                <div class="px-3 py-1.5 text-xs text-ink-muted border-b border-line flex items-center justify-between">
                  <span>Riwayat & daftar pribadi Anda</span>
                  <button
                    type="button"
                    class="text-xs text-ink-muted hover:text-ink"
                    @click="autocompleteOpen = false"
                  >
                    Tutup
                  </button>
                </div>
                <button
                  v-for="item in suggestions"
                  :key="item.key"
                  type="button"
                  class="w-full text-left px-3.5 py-2.5 hover:bg-canvas transition-colors flex items-center justify-between gap-2 border-b border-line/50 last:border-b-0"
                  @click="applySuggestion(item)"
                >
                  <div class="min-w-0">
                    <p class="text-sm font-medium text-ink truncate">{{ item.nama }}</p>
                    <p class="text-xs text-ink-muted truncate">
                      {{ CATEGORY_LABELS[item.kategori] }} · {{ item.porsiLabel }}
                      <span v-if="item.gulaG != null"> · Gula {{ item.gulaG }} g</span>
                    </p>
                  </div>
                  <span class="text-sm font-semibold text-ink tabular-nums shrink-0">
                    {{ item.kaloriPerPorsi }} kkal
                  </span>
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="food-calorie-input" class="block text-sm font-medium text-ink mb-1.5">
                  Kalori per porsi (kkal)
                </label>
                <input
                  id="food-calorie-input"
                  v-model="form.kaloriPerPorsi"
                  type="number"
                  inputmode="numeric"
                  min="0"
                  max="10000"
                  step="1"
                  placeholder="250"
                  class="w-full rounded-control border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink tabular-nums"
                />
              </div>

              <div>
                <label for="food-sugar-input" class="block text-sm font-medium text-ink mb-1.5">
                  Gula per porsi (gram, opsional)
                </label>
                <input
                  id="food-sugar-input"
                  v-model="form.gulaPerPorsi"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  max="500"
                  step="0.5"
                  placeholder="0"
                  class="w-full rounded-control border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink tabular-nums"
                />
              </div>
            </div>

            <div>
              <label for="food-portion-input" class="block text-sm font-medium text-ink mb-1.5">
                Jumlah porsi
              </label>
              <div class="flex items-center gap-2 flex-wrap">
                <input
                  id="food-portion-input"
                  v-model="form.porsi"
                  type="number"
                  inputmode="decimal"
                  min="0.1"
                  max="50"
                  step="0.1"
                  class="w-24 rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
                />
                <div class="flex items-center gap-1.5 flex-wrap">
                  <button
                    v-for="q in quickPortions"
                    :key="q"
                    type="button"
                    class="px-3 py-2 rounded-control text-xs font-medium border transition-colors tabular-nums"
                    :class="
                      form.porsi === q
                        ? 'bg-hero text-white border-hero'
                        : 'bg-canvas text-ink border-line hover:bg-surface-soft'
                    "
                    @click="form.porsi = q"
                  >
                    {{ q.replace('.', ',') }}
                  </button>
                </div>
              </div>
            </div>

            <div
              v-if="previewNutrition"
              class="rounded-control bg-surface-soft px-3.5 py-2.5 flex items-center justify-between text-sm"
            >
              <span class="text-ink-muted">Total tercatat</span>
              <span class="font-bold text-ink tabular-nums">
                {{ previewNutrition.kalori }} kkal
                <template v-if="previewNutrition.gulaG != null">
                  · {{ previewNutrition.gulaG }} g gula
                </template>
              </span>
            </div>

            <div>
              <span class="block text-sm font-medium text-ink mb-1.5">Waktu makan</span>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                <button
                  v-for="[key, label] in mealEntriesList"
                  :key="key"
                  type="button"
                  class="px-3 py-2 rounded-control text-xs font-medium border transition-colors text-center"
                  :class="
                    form.jenisMakan === key
                      ? 'bg-hero text-white border-hero'
                      : 'bg-canvas text-ink border-line hover:bg-surface-soft'
                  "
                  @click="form.jenisMakan = key"
                >
                  {{ label }}
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="food-date-input" class="block text-sm font-medium text-ink mb-1.5">
                  Tanggal
                </label>
                <input
                  id="food-date-input"
                  v-model="form.tanggal"
                  type="date"
                  class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
                />
              </div>
              <div>
                <label for="food-time-input" class="block text-sm font-medium text-ink mb-1.5">
                  Jam
                </label>
                <input
                  id="food-time-input"
                  v-model="form.waktu"
                  type="time"
                  class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
                />
              </div>
            </div>

            <div>
              <button
                type="button"
                class="text-xs font-medium text-ink-muted hover:text-ink inline-flex items-center gap-1"
                @click="showMacroFields = !showMacroFields"
              >
                <Icon
                  :name="showMacroFields ? 'lucide:chevron-up' : 'lucide:chevron-down'"
                  class="w-3.5 h-3.5"
                  aria-hidden="true"
                />
                <span>Makro opsional (protein, karbohidrat, lemak)</span>
              </button>

              <div v-if="showMacroFields" class="mt-2.5 grid grid-cols-3 gap-2.5">
                <div>
                  <label for="food-protein" class="block text-xs text-ink-muted mb-1">Protein (g)</label>
                  <input
                    id="food-protein"
                    v-model="form.proteinPerPorsi"
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="0"
                    class="w-full rounded-control border border-line bg-canvas px-2.5 py-2 text-sm text-ink tabular-nums"
                  />
                </div>
                <div>
                  <label for="food-karbo" class="block text-xs text-ink-muted mb-1">Karbo (g)</label>
                  <input
                    id="food-karbo"
                    v-model="form.karboPerPorsi"
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="0"
                    class="w-full rounded-control border border-line bg-canvas px-2.5 py-2 text-sm text-ink tabular-nums"
                  />
                </div>
                <div>
                  <label for="food-lemak" class="block text-xs text-ink-muted mb-1">Lemak (g)</label>
                  <input
                    id="food-lemak"
                    v-model="form.lemakPerPorsi"
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="0"
                    class="w-full rounded-control border border-line bg-canvas px-2.5 py-2 text-sm text-ink tabular-nums"
                  />
                </div>
              </div>
            </div>

            <label v-if="!editingEntry" class="flex items-center gap-2 text-xs text-ink-muted">
              <input v-model="saveToMyList" type="checkbox" class="rounded border-line" />
              <span>Simpan item ini ke daftar pribadi untuk dipakai ulang</span>
            </label>

            <p v-if="errorMessage" role="alert" class="text-sm text-danger font-medium">
              {{ errorMessage }}
            </p>

            <div class="pt-1 flex items-center justify-end gap-2.5">
              <button
                type="button"
                class="px-4 py-2.5 rounded-pill text-sm font-medium text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
                @click="closeFoodModal"
              >
                Batal
              </button>
              <button
                type="submit"
                :disabled="submitting"
                class="px-5 py-2.5 rounded-pill bg-hero text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {{ submitting ? 'Menyimpan...' : editingEntry ? 'Simpan perubahan' : 'Simpan catatan' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
