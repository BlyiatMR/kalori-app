<script setup lang="ts">
import type { GoalData, UserProfile } from '~~/shared/types/kalori'
import {
  calculateMifflinStJeor,
  formatNumberId,
  type ActivityKey,
  type GenderKey,
  type GoalDirectionKey,
} from '~~/shared/utils/calories'

const { user, authModalOpen, fetchCurrentUser } = useAuthUser()
const { bumpDataVersion } = useKaloriState()
const { showToast } = useToast()

const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined

const { data: goalRes } = await useAsyncData('settings-goal', () =>
  $fetch<{ goal: GoalData }>('/api/goal', { headers }),
)

const goalForm = reactive({
  targetKalori: 2000,
  usia: 25,
  jenisKelamin: 'L' as GenderKey,
  tinggiCm: 170,
  beratKg: 60,
  targetBeratKg: '' as string,
  aktivitas: 'moderate' as ActivityKey,
  tujuan: 'naik' as GoalDirectionKey,
})

const profileForm = reactive({
  nama: '',
  zonaWaktu: 'Asia/Jakarta',
  satuanBerat: 'kg' as 'kg' | 'lb',
  tampilkanAir: true,
  targetAirGelas: 8,
  targetGulaG: 50,
  tema: 'light' as 'light' | 'dark',
})

watch(
  () => goalRes.value?.goal,
  (g) => {
    if (!g) return
    goalForm.targetKalori = g.targetKalori
    if (g.usia != null) goalForm.usia = g.usia
    if (g.jenisKelamin) goalForm.jenisKelamin = g.jenisKelamin
    if (g.tinggiCm != null) goalForm.tinggiCm = g.tinggiCm
    if (g.beratKg != null) goalForm.beratKg = g.beratKg
    goalForm.targetBeratKg = g.targetBeratKg != null ? String(g.targetBeratKg) : ''
    if (g.aktivitas) goalForm.aktivitas = g.aktivitas
    if (g.tujuan) goalForm.tujuan = g.tujuan
  },
  { immediate: true },
)

watch(
  user,
  (u) => {
    if (!u) return
    profileForm.nama = u.nama
    profileForm.zonaWaktu = u.zonaWaktu
    profileForm.satuanBerat = u.satuanBerat
    profileForm.tampilkanAir = u.tampilkanAir
    profileForm.targetAirGelas = u.targetAirGelas
    profileForm.targetGulaG = u.targetGulaG
    profileForm.tema = u.tema
  },
  { immediate: true },
)

const mifflinPreview = computed(() =>
  calculateMifflinStJeor({
    usia: goalForm.usia,
    jenisKelamin: goalForm.jenisKelamin,
    tinggiCm: goalForm.tinggiCm,
    beratKg: goalForm.beratKg,
    aktivitas: goalForm.aktivitas,
    tujuan: goalForm.tujuan,
  }),
)

function applyCalculatedTarget() {
  goalForm.targetKalori = mifflinPreview.value.targetKalori
}

const savingGoal = ref(false)
const savingProfile = ref(false)
const confirmDeleteOpen = ref(false)
const deletingAll = ref(false)

async function saveGoal() {
  savingGoal.value = true
  try {
    const targetBeratStr = String(goalForm.targetBeratKg ?? '').trim()
    const parsedTargetWeight = targetBeratStr ? Number(targetBeratStr) : null
    await $fetch('/api/goal', {
      method: 'PUT',
      body: {
        targetKalori: Number(goalForm.targetKalori),
        usia: Number(goalForm.usia),
        jenisKelamin: goalForm.jenisKelamin,
        tinggiCm: Number(goalForm.tinggiCm),
        beratKg: Number(goalForm.beratKg),
        targetBeratKg:
          parsedTargetWeight != null && Number.isFinite(parsedTargetWeight)
            ? parsedTargetWeight
            : null,
        aktivitas: goalForm.aktivitas,
        tujuan: goalForm.tujuan,
      },
    })
    bumpDataVersion()
    showToast({ message: 'Target kalori tersimpan.', type: 'success' })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    showToast({
      message: fetchErr?.data?.message || 'Gagal menyimpan target kalori.',
      type: 'error',
    })
  } finally {
    savingGoal.value = false
  }
}

async function saveProfile() {
  savingProfile.value = true
  try {
    const res = await $fetch<{ settings: UserProfile }>('/api/settings', {
      method: 'PUT',
      body: {
        nama: profileForm.nama,
        zonaWaktu: profileForm.zonaWaktu,
        satuanBerat: profileForm.satuanBerat,
        tampilkanAir: profileForm.tampilkanAir,
        targetAirGelas: Number(profileForm.targetAirGelas),
        targetGulaG: Number(profileForm.targetGulaG),
        tema: profileForm.tema,
      },
    })
    applyThemeClass(res.settings.tema)
    await fetchCurrentUser()
    bumpDataVersion()
    showToast({ message: 'Pengaturan tersimpan.', type: 'success' })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    showToast({
      message: fetchErr?.data?.message || 'Gagal menyimpan pengaturan.',
      type: 'error',
    })
  } finally {
    savingProfile.value = false
  }
}

async function handleDeleteAllData() {
  deletingAll.value = true
  try {
    await $fetch('/api/settings/data', { method: 'DELETE' })
    confirmDeleteOpen.value = false
    bumpDataVersion()
    showToast({ message: 'Seluruh data catatan telah dihapus.', type: 'info' })
  } catch {
    showToast({ message: 'Gagal menghapus data.', type: 'error' })
  } finally {
    deletingAll.value = false
  }
}

const timezones = [
  { value: 'Asia/Jakarta', label: 'WIB (Asia/Jakarta)' },
  { value: 'Asia/Makassar', label: 'WITA (Asia/Makassar)' },
  { value: 'Asia/Jayapura', label: 'WIT (Asia/Jayapura)' },
  { value: 'Asia/Singapore', label: 'Singapura (Asia/Singapore)' },
  { value: 'UTC', label: 'UTC' },
]
</script>

<template>
  <div class="space-y-6">
    <header>
      <h1 class="text-2xl font-bold text-ink tracking-tight">Pengaturan</h1>
      <p class="text-sm text-ink-muted mt-0.5">
        Atur target kalori harian (termasuk target menaikkan berat badan), target air putih, batas gula, dan preferensi Anda.
      </p>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <section class="lg:col-span-7 bg-surface rounded-card p-5 border border-line/60 space-y-4">
        <div>
          <h2 class="text-base font-bold text-ink">Target kalori & berat badan</h2>
          <p class="text-xs text-ink-muted mt-0.5">
            Hitung kebutuhan dengan rumus Mifflin-St Jeor (surplus +400 kkal/hari untuk menaikkan berat badan) atau isi target sendiri.
          </p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label for="set-usia" class="block text-xs font-medium text-ink mb-1">Umur (tahun)</label>
            <input
              id="set-usia"
              v-model.number="goalForm.usia"
              type="number"
              min="10"
              max="120"
              class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
            />
          </div>

          <div>
            <label for="set-gender" class="block text-xs font-medium text-ink mb-1">Jenis kelamin</label>
            <select
              id="set-gender"
              v-model="goalForm.jenisKelamin"
              class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
            >
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>

          <div>
            <label for="set-tinggi" class="block text-xs font-medium text-ink mb-1">Tinggi (cm)</label>
            <input
              id="set-tinggi"
              v-model.number="goalForm.tinggiCm"
              type="number"
              min="80"
              max="250"
              class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
            />
          </div>

          <div>
            <label for="set-berat" class="block text-xs font-medium text-ink mb-1">Berat sekarang (kg)</label>
            <input
              id="set-berat"
              v-model.number="goalForm.beratKg"
              type="number"
              min="20"
              max="350"
              step="0.5"
              class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
            />
          </div>

          <div>
            <label for="set-target-berat" class="block text-xs font-medium text-ink mb-1">Target berat (kg)</label>
            <input
              id="set-target-berat"
              v-model="goalForm.targetBeratKg"
              type="number"
              min="20"
              max="350"
              step="0.5"
              placeholder="Opsional"
              class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
            />
          </div>

          <div>
            <label for="set-aktivitas" class="block text-xs font-medium text-ink mb-1">Aktivitas</label>
            <select
              id="set-aktivitas"
              v-model="goalForm.aktivitas"
              class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
            >
              <option value="sedentary">Jarang bergerak</option>
              <option value="light">Ringan (1-3 hari/minggu)</option>
              <option value="moderate">Sedang (3-5 hari/minggu)</option>
              <option value="active">Aktif (6-7 hari/minggu)</option>
              <option value="very_active">Sangat aktif</option>
            </select>
          </div>

          <div class="col-span-2 sm:col-span-3">
            <label for="set-tujuan" class="block text-xs font-medium text-ink mb-1">Tujuan berat badan</label>
            <select
              id="set-tujuan"
              v-model="goalForm.tujuan"
              class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
            >
              <option value="naik">Menambah berat badan (+400 kkal/hari)</option>
              <option value="jaga">Menjaga berat badan</option>
              <option value="turun">Menurunkan berat badan (-400 kkal/hari)</option>
            </select>
          </div>
        </div>

        <div class="rounded-control bg-surface-soft p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div class="text-xs text-ink">
            <p>
              Hasil kalkulator:
              <strong class="tabular-nums">{{ formatNumberId(mifflinPreview.targetKalori) }} kkal/hari</strong>
            </p>
            <p class="text-ink-muted mt-0.5 tabular-nums">
              BMR {{ formatNumberId(mifflinPreview.bmr) }} kkal, TDEE {{ formatNumberId(mifflinPreview.tdee) }} kkal
            </p>
          </div>
          <button
            type="button"
            class="px-3.5 py-2 rounded-pill bg-hero text-white text-xs font-semibold shrink-0"
            @click="applyCalculatedTarget"
          >
            Pakai hasil hitungan
          </button>
        </div>

        <div class="pt-2 border-t border-line/70 space-y-3">
          <div>
            <label for="set-target-manual" class="block text-xs font-medium text-ink mb-1">
              Target kalori harian yang digunakan (kkal)
            </label>
            <input
              id="set-target-manual"
              v-model.number="goalForm.targetKalori"
              type="number"
              min="500"
              max="10000"
              class="w-full sm:w-56 rounded-control border border-line bg-canvas px-3 py-2 text-sm font-semibold text-ink tabular-nums"
            />
          </div>

          <p
            v-if="goalForm.targetKalori < 1200"
            role="status"
            class="rounded-control border border-line bg-canvas px-3.5 py-2.5 text-xs text-ink-muted leading-relaxed"
          >
            Target di bawah 1.200 kkal tergolong sangat rendah. Pertimbangkan untuk berkonsultasi dengan tenaga kesehatan sebelum menerapkannya.
          </p>

          <button
            type="button"
            :disabled="savingGoal"
            class="px-5 py-2.5 rounded-pill bg-hero text-white text-sm font-semibold disabled:opacity-60"
            @click="saveGoal"
          >
            {{ savingGoal ? 'Menyimpan...' : 'Simpan target' }}
          </button>
        </div>
      </section>

      <section class="lg:col-span-5 bg-surface rounded-card p-5 border border-line/60 space-y-4">
        <h2 class="text-base font-bold text-ink">Target air, gula & preferensi</h2>

        <div class="space-y-3">
          <div>
            <label for="pref-nama" class="block text-xs font-medium text-ink mb-1">Nama tampilan</label>
            <input
              id="pref-nama"
              v-model="profileForm.nama"
              type="text"
              maxlength="60"
              class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="pref-air" class="block text-xs font-medium text-ink mb-1">
                Target air putih (gelas/hari)
              </label>
              <input
                id="pref-air"
                v-model.number="profileForm.targetAirGelas"
                type="number"
                min="1"
                max="30"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
              />
            </div>
            <div>
              <label for="pref-gula" class="block text-xs font-medium text-ink mb-1">
                Batas gula harian (g)
              </label>
              <input
                id="pref-gula"
                v-model.number="profileForm.targetGulaG"
                type="number"
                min="5"
                max="300"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
              />
            </div>
          </div>

          <div>
            <label for="pref-tz" class="block text-xs font-medium text-ink mb-1">Zona waktu</label>
            <select
              id="pref-tz"
              v-model="profileForm.zonaWaktu"
              class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
            >
              <option v-for="tz in timezones" :key="tz.value" :value="tz.value">
                {{ tz.label }}
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="pref-unit" class="block text-xs font-medium text-ink mb-1">Satuan berat</label>
              <select
                id="pref-unit"
                v-model="profileForm.satuanBerat"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="lb">Pon (lb)</option>
              </select>
            </div>

            <div>
              <label for="pref-tema" class="block text-xs font-medium text-ink mb-1">Tema warna</label>
              <select
                id="pref-tema"
                v-model="profileForm.tema"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
              >
                <option value="light">Terang</option>
                <option value="dark">Gelap</option>
              </select>
            </div>
          </div>

          <label class="flex items-center gap-2.5 pt-1 text-sm text-ink">
            <input v-model="profileForm.tampilkanAir" type="checkbox" class="rounded border-line" />
            <span>Tampilkan perintah & penghitung air putih di dasbor</span>
          </label>
        </div>

        <button
          type="button"
          :disabled="savingProfile"
          class="px-5 py-2.5 rounded-pill bg-hero text-white text-sm font-semibold disabled:opacity-60"
          @click="saveProfile"
        >
          {{ savingProfile ? 'Menyimpan...' : 'Simpan preferensi' }}
        </button>

        <div class="pt-4 border-t border-line/70 space-y-2.5">
          <h3 class="text-sm font-semibold text-ink">Akun & data</h3>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class="px-3.5 py-2 rounded-control border border-line text-xs font-medium text-ink hover:bg-canvas"
              @click="authModalOpen = true"
            >
              Kelola akun
            </button>
            <a
              href="/api/export.csv"
              download="kalori-riwayat.csv"
              class="px-3.5 py-2 rounded-control border border-line text-xs font-medium text-ink hover:bg-canvas"
            >
              Ekspor data CSV
            </a>
            <button
              type="button"
              class="px-3.5 py-2 rounded-control border border-danger/50 text-xs font-medium text-danger hover:bg-danger/10"
              @click="confirmDeleteOpen = true"
            >
              Hapus semua data
            </button>
          </div>
        </div>
      </section>
    </div>

    <section class="rounded-card bg-surface border border-line/60 px-5 py-4 text-xs text-ink-muted">
      Kalori adalah alat bantu pencatat makanan dan bukan pengganti nasihat medis atau gizi profesional.
    </section>

    <Teleport to="body">
      <Transition name="panel">
        <div
          v-if="confirmDeleteOpen"
          class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi hapus semua data"
          @click.self="confirmDeleteOpen = false"
        >
          <div class="panel-sheet w-full max-w-sm bg-surface text-ink rounded-card p-6 border border-line space-y-4">
            <h2 class="text-base font-bold text-ink">Hapus semua data?</h2>
            <p class="text-xs text-ink-muted leading-relaxed">
              Tindakan ini akan menghapus seluruh catatan makanan, minuman, berat badan, air minum, dan daftar pribadi Anda secara permanen.
            </p>
            <div class="flex justify-end gap-2">
              <button
                type="button"
                class="px-4 py-2 rounded-pill text-xs font-medium text-ink-muted hover:bg-canvas"
                @click="confirmDeleteOpen = false"
              >
                Batal
              </button>
              <button
                type="button"
                :disabled="deletingAll"
                class="px-4 py-2 rounded-pill bg-danger text-white text-xs font-semibold disabled:opacity-60"
                @click="handleDeleteAllData"
              >
                {{ deletingAll ? 'Menghapus...' : 'Ya, hapus semua' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
