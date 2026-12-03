import { eq } from 'drizzle-orm'
import { db } from '../db'
import { goals } from '../db/schema'
import { requireAuthenticatedUser } from '../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const [goal] = await db.select().from(goals).where(eq(goals.userId, user.id)).limit(1)

  if (!goal) {
    return {
      goal: {
        userId: user.id,
        targetKalori: 2000,
        usia: null,
        jenisKelamin: null,
        tinggiCm: null,
        beratKg: null,
        targetBeratKg: null,
        aktivitas: null,
        tujuan: null,
        diperbaruiPada: new Date().toISOString(),
      },
    }
  }

  return { goal }
})
