import { eq } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { db } from '../db'
import { users } from '../db/schema'

export type DbUser = typeof users.$inferSelect

export function sanitizeUser(user: DbUser) {
  return {
    id: user.id,
    email: user.email,
    nama: user.nama,
    zonaWaktu: user.zonaWaktu,
    satuanBerat: user.satuanBerat as 'kg' | 'lb',
    tampilkanAir: user.tampilkanAir,
    targetAirGelas: user.targetAirGelas,
    targetGulaG: user.targetGulaG,
    tema: user.tema as 'light' | 'dark',
  }
}

export async function resolveSessionUser(event: H3Event): Promise<DbUser | null> {
  const session = await getUserSession(event)
  const sessionUser = session?.user as { id?: number } | undefined

  if (!sessionUser?.id) {
    return null
  }

  const [found] = await db.select().from(users).where(eq(users.id, sessionUser.id)).limit(1)
  return found ?? null
}

export async function requireAuthenticatedUser(event: H3Event): Promise<DbUser> {
  const user = await resolveSessionUser(event)
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'UNAUTHORIZED',
      message: 'Silakan buat akun atau masuk terlebih dahulu.',
      data: { code: 'UNAUTHORIZED' },
    })
  }
  return user
}
