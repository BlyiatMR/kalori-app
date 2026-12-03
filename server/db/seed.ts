import { scryptSync, randomBytes } from 'node:crypto'

export function hashPasswordLocal(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPasswordLocal(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':')
  if (!salt || !key) return false
  const derived = scryptSync(password, salt, 64).toString('hex')
  return derived === key
}

/**
 * Aplikasi dimulai benar-benar dari 0 tanpa pengguna bawaan atau catatan buatan.
 * Pengguna mendaftar dan mengisi data profil, target kalori, makanan/minuman,
 * asupan air, gula, dan berat badan secara mandiri.
 */
export async function ensureSeedData(): Promise<void> {
  // Tidak ada data dummy yang diisi otomatis.
}
