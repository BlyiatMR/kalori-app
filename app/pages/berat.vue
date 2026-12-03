<script setup lang="ts">
import type { WeightItem } from '~~/shared/types/kalori'
import { formatDateLabelId } from '~~/shared/utils/dates'

const { user } = useAuthUser()
const { getTodayForUser, dataVersion, bumpDataVersion } = useKaloriState()
const { showToast } = useToast()

const unit = computed(() => user.value?.satuanBerat ?? 'kg')
const tanggal = ref(getTodayForUser())
const inputBerat = ref('')
const saving = ref(false)
const formError = ref('')

const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined

const { data: weightsRes, pending } = await useAsyncData(
  'weights-list',
  () => $fetch<{ weights: WeightItem[] }>('/api/weights', { headers }),
  { watch: [dataVersion] },
)

const weights = computed(() => weightsRes.value?.weights ?? [])
const reversedWeights = computed(() => [...weights.value].reverse())
const latestWeight = computed(() => weights.value[weights.value.length - 1] ?? null)

function displayWeight(kg: number): string {
  const val = unit.value === 'lb' ? kg * 2.20462 : kg
  return (Math.round(val * 10) / 10).toFixed(1)
}

async function handleAddWeight() {
  formError.value = ''
  const beratStr = String(inputBerat.value ?? '').trim()
  const raw = Number(beratStr.replace(',', '.'))
  if (!beratStr || !Number.isFinite(raw) || raw <= 0) {
    formError.value = 'Masukkan angka berat badan yang valid.'
    return
  }

  const beratKg = unit.value === 'lb' ? Math.round((raw / 2.20462) * 10) / 10 : raw
  if (beratKg < 20 || beratKg > 350) {
    formError.value = 'Berat badan harus berada di rentang 20 sampai 350 kg.'
    return
  }

  saving.value = true
  try {
    await $fetch('/api/weights', {
      method: 'POST',
      body: { tanggal: tanggal.value, beratKg },
    })
    inputBerat.value = ''
    bumpDataVersion()
    showToast({ message: 'Catatan berat tersimpan.', type: 'success' })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    formError.value = fetchErr?.data?.message || 'Gagal menyimpan catatan berat.'
  } finally {
    saving.value = false
  }
}

async function handleDeleteWeight(item: WeightItem) {
  try {
    await $fetch(`/api/weights/${item.id}`, { method: 'DELETE' })
    bumpDataVersion()
    showToast({ message: 'Catatan berat dihapus.', type: 'info' })
  } catch {
    showToast({ message: 'Gagal menghapus catatan berat.', type: 'error' })
  }
}
</script>

<template>
  <div class="space-y-6">
    <header>
      <h1 class="text-2xl font-bold text-ink tracking-tight">Berat badan</h1>
      <p class="text-sm text-ink-muted mt-0.5">
        Catat berat badan secara berkala untuk memantau tren jangka panjang.
      </p>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <section class="lg:col-span-4 bg-surface rounded-card p-5 border border-line/60 space-y-4">
        <div v-if="latestWeight" class="rounded-control bg-surface-soft p-3.5">
          <p class="text-xs text-ink-muted">Catatan terakhir</p>
          <p class="text-2xl font-bold text-ink tabular-nums mt-0.5">
            {{ displayWeight(latestWeight.beratKg) }} {{ unit }}
          </p>
          <p class="text-xs text-ink-muted mt-0.5">{{ formatDateLabelId(latestWeight.tanggal) }}</p>
        </div>

        <form class="space-y-3" @submit.prevent="handleAddWeight">
          <div>
            <label for="weight-date" class="block text-xs font-medium text-ink mb-1">Tanggal</label>
            <input
              id="weight-date"
              v-model="tanggal"
              type="date"
              class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
            />
          </div>

          <div>
            <label for="weight-value" class="block text-xs font-medium text-ink mb-1">
              Berat badan ({{ unit }})
            </label>
            <input
              id="weight-value"
              v-model="inputBerat"
              type="number"
              step="0.1"
              inputmode="decimal"
              placeholder="Contoh: 68.5"
              class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
            />
          </div>

          <p v-if="formError" role="alert" class="text-xs text-danger font-medium">
            {{ formError }}
          </p>

          <button
            type="submit"
            :disabled="saving"
            class="w-full py-2.5 rounded-pill bg-hero text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {{ saving ? 'Menyimpan...' : 'Simpan berat' }}
          </button>
        </form>
      </section>

      <section class="lg:col-span-8 bg-surface rounded-card p-5 border border-line/60">
        <h2 class="text-base font-bold text-ink mb-4">Grafik tren berat badan</h2>

        <div v-if="pending && !weightsRes" class="h-60 rounded-control bg-canvas animate-pulse" />
        <div v-else-if="weights.length === 0" class="py-12 text-center text-sm text-ink-muted">
          Belum ada catatan berat badan. Tambahkan catatan pertama Anda di sebelah kiri.
        </div>
        <WeightLineChart v-else :weights="weights" :unit="unit" />
      </section>
    </div>

    <section v-if="reversedWeights.length > 0" class="bg-surface rounded-card p-5 border border-line/60">
      <h2 class="text-base font-bold text-ink mb-3">Riwayat catatan berat</h2>
      <ul class="divide-y divide-line/60">
        <li
          v-for="item in reversedWeights"
          :key="item.id"
          class="py-3 flex items-center justify-between gap-3 text-sm"
        >
          <span class="text-ink">{{ formatDateLabelId(item.tanggal) }}</span>
          <div class="flex items-center gap-3">
            <span class="font-semibold text-ink tabular-nums">
              {{ displayWeight(item.beratKg) }} {{ unit }}
            </span>
            <button
              type="button"
              class="p-1.5 rounded-control text-ink-muted hover:text-danger hover:bg-danger/10"
              :aria-label="`Hapus catatan berat ${item.tanggal}`"
              @click="handleDeleteWeight(item)"
            >
              <Icon name="lucide:trash-2" class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

