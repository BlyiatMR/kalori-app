import type { UserProfile } from '~~/shared/types/kalori'
import type { ActivityKey, GenderKey, GoalDirectionKey } from '~~/shared/utils/calories'

export interface RegisterProfilePayload {
  nama: string
  email: string
  password: string
  usia: number
  jenisKelamin: GenderKey
  tinggiCm: number
  beratKg: number
  targetBeratKg?: number | null
  aktivitas: ActivityKey
  tujuan: GoalDirectionKey
  targetKalori?: number
  targetAirGelas: number
  targetGulaG: number
  zonaWaktu: string
}

export function applyThemeClass(tema: 'light' | 'dark') {
  if (!import.meta.client) return
  const root = document.documentElement
  if (tema === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

export function useAuthUser() {
  const user = useState<UserProfile | null>('kalori-user', () => null)
  const authModalOpen = useState<boolean>('kalori-auth-modal', () => false)
  const loadingUser = useState<boolean>('kalori-user-loading', () => false)

  async function fetchCurrentUser() {
    loadingUser.value = true
    try {
      const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
      const res = await $fetch<{ user: UserProfile | null }>('/api/auth/me', { headers })
      user.value = res.user
      if (res.user) {
        applyThemeClass(res.user.tema)
      }
      return res.user
    } finally {
      loadingUser.value = false
    }
  }

  async function loginWithEmail(email: string, password: string) {
    const res = await $fetch<{ user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    user.value = res.user
    applyThemeClass(res.user.tema)
    authModalOpen.value = false
    return res.user
  }

  async function registerWithProfile(payload: RegisterProfilePayload) {
    const res = await $fetch<{ user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: payload,
    })
    user.value = res.user
    applyThemeClass(res.user.tema)
    authModalOpen.value = false
    return res.user
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    authModalOpen.value = false
  }

  return {
    user,
    authModalOpen,
    loadingUser,
    fetchCurrentUser,
    loginWithEmail,
    registerWithProfile,
    logout,
  }
}
