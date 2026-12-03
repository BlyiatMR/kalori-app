<script setup lang="ts">
import {
  calculateMifflinStJeor,
  formatNumberId,
  type ActivityKey,
  type GenderKey,
  type GoalDirectionKey,
} from '~~/shared/utils/calories'

const { loginWithEmail, registerWithProfile } = useAuthUser()
const { bumpDataVersion, selectedDate, getTodayForUser, latestTip } = useKaloriState()
const { showToast } = useToast()

const mode = ref<'register' | 'login'>('register')
const submitting = ref(false)
const errorMessage = ref('')

const loginForm = reactive({
  email: '',
  password: '',
})

const regForm = reactive({
  nama: '',
  email: '',
  password: '',
  usia: 25,
  jenisKelamin: 'L' as GenderKey,
  tinggiCm: 170,
  beratKg: 60,
  targetBeratKg: '',
  aktivitas: 'moderate' as ActivityKey,
  tujuan: 'naik' as GoalDirectionKey,
  targetKaloriOverride: '',
  targetAirGelas: 8,
  targetGulaG: 50,
  zonaWaktu: 'Asia/Jakarta',
})

const calculated = computed(() =>
  calculateMifflinStJeor({
    usia: Number(regForm.usia) || 25,
    jenisKelamin: regForm.jenisKelamin,
    tinggiCm: Number(regForm.tinggiCm) || 170,
    beratKg: Number(regForm.beratKg) || 60,
    aktivitas: regForm.aktivitas,
    tujuan: regForm.tujuan,
  }),
)

const effectiveTarget = computed(() => {
  const overrideStr = String(regForm.targetKaloriOverride ?? '').trim()
  const custom = Number(overrideStr)
  if (overrideStr && Number.isFinite(custom) && custom >= 500) {
    return Math.round(custom)
  }
  return calculated.value.targetKalori
})

async function handleLogin() {
  errorMessage.value = ''
  submitting.value = true
  try {
    await loginWithEmail(loginForm.email, loginForm.password)
    selectedDate.value = getTodayForUser()
    latestTip.value = null
    bumpDataVersion()
    showToast({ message: 'Berhasil masuk.', type: 'success' })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    errorMessage.value = fetchErr?.data?.message || 'Email atau kata sandi tidak cocok.'
  } finally {
    submitting.value = false
  }
}

async function handleRegister() {
  errorMessage.value = ''
  if (!regForm.nama.trim()) {
    errorMessage.value = 'Nama wajib diisi.'
    return
  }

  const targetBeratStr = String(regForm.targetBeratKg ?? '').trim()
  const targetBerat = targetBeratStr ? Number(targetBeratStr) : null
  submitting.value = true
  try {
    await registerWithProfile({
      nama: regForm.nama.trim(),
      email: regForm.email.trim(),
      password: regForm.password,
      usia: Number(regForm.usia),
      jenisKelamin: regForm.jenisKelamin,
      tinggiCm: Number(regForm.tinggiCm),
      beratKg: Number(regForm.beratKg),
      targetBeratKg: targetBerat && Number.isFinite(targetBerat) ? targetBerat : null,
      aktivitas: regForm.aktivitas,
      tujuan: regForm.tujuan,
      targetKalori: effectiveTarget.value,
      targetAirGelas: Number(regForm.targetAirGelas) || 8,
      targetGulaG: Number(regForm.targetGulaG) || 50,
      zonaWaktu: regForm.zonaWaktu,
    })
    selectedDate.value = getTodayForUser()
    latestTip.value = null
    bumpDataVersion()
    showToast({ message: 'Akun dibuat. Catatan Anda dimulai dari 0.', type: 'success' })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    errorMessage.value = fetchErr?.data?.message || 'Gagal membuat akun. Periksa isian Anda.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-canvas text-ink flex items-center justify-center p-4 sm:p-6">
    <div class="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-card overflow-hidden border border-line bg-surface">
      <div class="lg:col-span-4 bg-hero text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div class="space-y-4">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-control bg-accent text-accent-ink flex items-center justify-center font-bold">
              K
            </div>
            <span class="text-xl font-bold tracking-tight">Kalori</span>
          </div>

          <h1 class="text-xl sm:text-2xl font-bold leading-snug">
            Mulai catatan harian dari data Anda sendiri
          </h1>
          <p class="text-sm text-white/75 leading-relaxed">
            Isi profil tubuh untuk menghitung kebutuhan kalori harian — termasuk target surplus untuk menambah berat badan, target minum air putih, dan hitungan asupan gula.
          </p>
        </div>

        <div class="rounded-control bg-sidebar-elevated p-4 space-y-1.5">
          <p class="text-xs text-white/70">Estimasi target harian Anda</p>
          <p class="text-2xl font-bold tabular-nums">
            {{ formatNumberId(effectiveTarget) }} <span class="text-sm font-normal text-white/75">kkal/hari</span>
          </p>
          <p class="text-xs text-white/65 tabular-nums">
            BMR {{ formatNumberId(calculated.bmr) }} kkal, TDEE {{ formatNumberId(calculated.tdee) }} kkal
          </p>
        </div>
      </div>

      <div class="lg:col-span-8 p-6 sm:p-8">
        <div class="grid grid-cols-2 gap-1.5 p-1 rounded-control bg-canvas mb-6 max-w-xs">
          <button
            type="button"
            class="py-2 rounded-control text-xs font-semibold transition-colors"
            :class="mode === 'register' ? 'bg-hero text-white' : 'text-ink-muted hover:text-ink'"
            @click="mode = 'register'; errorMessage = ''"
          >
            Buat akun baru
          </button>
          <button
            type="button"
            class="py-2 rounded-control text-xs font-semibold transition-colors"
            :class="mode === 'login' ? 'bg-hero text-white' : 'text-ink-muted hover:text-ink'"
            @click="mode = 'login'; errorMessage = ''"
          >
            Masuk
          </button>
        </div>

        <form v-if="mode === 'login'" class="space-y-4 max-w-md" @submit.prevent="handleLogin">
          <div>
            <label for="login-email" class="block text-xs font-medium text-ink mb-1">Email</label>
            <input
              id="login-email"
              v-model="loginForm.email"
              type="email"
              required
              placeholder="nama@email.com"
              class="w-full rounded-control border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink"
            />
          </div>

          <div>
            <label for="login-password" class="block text-xs font-medium text-ink mb-1">Kata sandi</label>
            <input
              id="login-password"
              v-model="loginForm.password"
              type="password"
              required
              class="w-full rounded-control border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink"
            />
          </div>

          <p v-if="errorMessage" role="alert" class="text-xs text-danger font-medium">
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            :disabled="submitting"
            class="px-6 py-2.5 rounded-pill bg-hero text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {{ submitting ? 'Memproses...' : 'Masuk ke akun' }}
          </button>
        </form>

        <form v-else class="space-y-4" @submit.prevent="handleRegister">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label for="reg-nama" class="block text-xs font-medium text-ink mb-1">Nama</label>
              <input
                id="reg-nama"
                v-model="regForm.nama"
                type="text"
                required
                placeholder="Nama Anda"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label for="reg-email" class="block text-xs font-medium text-ink mb-1">Email</label>
              <input
                id="reg-email"
                v-model="regForm.email"
                type="email"
                required
                placeholder="nama@email.com"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label for="reg-pass" class="block text-xs font-medium text-ink mb-1">Kata sandi</label>
              <input
                id="reg-pass"
                v-model="regForm.password"
                type="password"
                required
                minlength="6"
                placeholder="Min. 6 karakter"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label for="reg-usia" class="block text-xs font-medium text-ink mb-1">Umur (tahun)</label>
              <input
                id="reg-usia"
                v-model.number="regForm.usia"
                type="number"
                min="10"
                max="120"
                required
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
              />
            </div>

            <div>
              <label for="reg-gender" class="block text-xs font-medium text-ink mb-1">Jenis kelamin</label>
              <select
                id="reg-gender"
                v-model="regForm.jenisKelamin"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>

            <div>
              <label for="reg-tinggi" class="block text-xs font-medium text-ink mb-1">Tinggi (cm)</label>
              <input
                id="reg-tinggi"
                v-model.number="regForm.tinggiCm"
                type="number"
                min="80"
                max="250"
                required
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
              />
            </div>

            <div>
              <label for="reg-berat" class="block text-xs font-medium text-ink mb-1">Berat (kg)</label>
              <input
                id="reg-berat"
                v-model.number="regForm.beratKg"
                type="number"
                min="20"
                max="350"
                step="0.5"
                required
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label for="reg-tujuan" class="block text-xs font-medium text-ink mb-1">Tujuan</label>
              <select
                id="reg-tujuan"
                v-model="regForm.tujuan"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
              >
                <option value="naik">Menambah berat badan (+400 kkal)</option>
                <option value="jaga">Menjaga berat badan</option>
                <option value="turun">Menurunkan berat badan (-400 kkal)</option>
              </select>
            </div>

            <div>
              <label for="reg-aktivitas" class="block text-xs font-medium text-ink mb-1">Aktivitas</label>
              <select
                id="reg-aktivitas"
                v-model="regForm.aktivitas"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink"
              >
                <option value="sedentary">Jarang bergerak</option>
                <option value="light">Ringan (1-3 hari/minggu)</option>
                <option value="moderate">Sedang (3-5 hari/minggu)</option>
                <option value="active">Aktif (6-7 hari/minggu)</option>
                <option value="very_active">Sangat aktif</option>
              </select>
            </div>

            <div>
              <label for="reg-target-berat" class="block text-xs font-medium text-ink mb-1">
                Target berat (kg, opsional)
              </label>
              <input
                id="reg-target-berat"
                v-model="regForm.targetBeratKg"
                type="number"
                min="20"
                max="350"
                step="0.5"
                placeholder="Contoh: 66"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label for="reg-target-kal" class="block text-xs font-medium text-ink mb-1">
                Ubah target kalori (opsional)
              </label>
              <input
                id="reg-target-kal"
                v-model="regForm.targetKaloriOverride"
                type="number"
                min="500"
                max="10000"
                :placeholder="String(calculated.targetKalori)"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
              />
            </div>

            <div>
              <label for="reg-air" class="block text-xs font-medium text-ink mb-1">
                Target air putih (gelas/hari)
              </label>
              <input
                id="reg-air"
                v-model.number="regForm.targetAirGelas"
                type="number"
                min="1"
                max="30"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
              />
            </div>

            <div>
              <label for="reg-gula" class="block text-xs font-medium text-ink mb-1">
                Batas gula harian (g)
              </label>
              <input
                id="reg-gula"
                v-model.number="regForm.targetGulaG"
                type="number"
                min="5"
                max="300"
                class="w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink tabular-nums"
              />
            </div>
          </div>

          <p
            v-if="effectiveTarget < 1200"
            role="status"
            class="rounded-control border border-line bg-canvas px-3 py-2 text-xs text-ink-muted"
          >
            Target di bawah 1.200 kkal tergolong sangat rendah. Pertimbangkan berkonsultasi dengan tenaga kesehatan sebelum menerapkannya.
          </p>

          <p v-if="errorMessage" role="alert" class="text-xs text-danger font-medium">
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            :disabled="submitting"
            class="px-6 py-2.5 rounded-pill bg-hero text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {{ submitting ? 'Menyiapkan akun...' : 'Mulai catat dari sekarang' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

