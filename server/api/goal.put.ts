import { eq } from 'drizzle-orm'
import { db } from '../db'
import { goals } from '../db/schema'
import { requireAuthenticatedUser } from '../utils/auth'
import { parseBodyWithZod } from '../utils/http'
import { updateGoalSchema } from '../utils/validation'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const body = await parseBodyWithZod(event, updateGoalSchema)
  const nowIso = new Date().toISOString()

  const [existing] = await db.select().from(goals).where(eq(goals.userId, user.id)).limit(1)

  if (existing) {
    const [updated] = await db
      .update(goals)
      .set({
        targetKalori: body.targetKalori,
        usia: body.usia ?? existing.usia,
        jenisKelamin: body.jenisKelamin ?? existing.jenisKelamin,
        tinggiCm: body.tinggiCm ?? existing.tinggiCm,
        beratKg: body.beratKg ?? existing.beratKg,
        targetBeratKg: body.targetBeratKg !== undefined ? body.targetBeratKg : existing.targetBeratKg,
        aktivitas: body.aktivitas ?? existing.aktivitas,
        tujuan: body.tujuan ?? existing.tujuan,
        diperbaruiPada: nowIso,
      })
      .where(eq(goals.userId, user.id))
      .returning()

    return { goal: updated }
  }

  const [created] = await db
    .insert(goals)
    .values({
      userId: user.id,
      targetKalori: body.targetKalori,
      usia: body.usia ?? null,
      jenisKelamin: body.jenisKelamin ?? null,
      tinggiCm: body.tinggiCm ?? null,
      beratKg: body.beratKg ?? null,
      targetBeratKg: body.targetBeratKg ?? null,
      aktivitas: body.aktivitas ?? null,
      tujuan: body.tujuan ?? null,
      diperbaruiPada: nowIso,
    })
    .returning()

  return { goal: created }
})
