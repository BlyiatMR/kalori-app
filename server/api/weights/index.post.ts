import { and, eq } from 'drizzle-orm'
import { db } from '../../db'
import { weights } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { parseBodyWithZod } from '../../utils/http'
import { createWeightSchema } from '../../utils/validation'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const body = await parseBodyWithZod(event, createWeightSchema)

  const [existing] = await db
    .select()
    .from(weights)
    .where(and(eq(weights.userId, user.id), eq(weights.tanggal, body.tanggal)))
    .limit(1)

  if (existing) {
    const [updated] = await db
      .update(weights)
      .set({ beratKg: body.beratKg })
      .where(and(eq(weights.id, existing.id), eq(weights.userId, user.id)))
      .returning()

    return { weight: updated }
  }

  const [created] = await db
    .insert(weights)
    .values({
      userId: user.id,
      tanggal: body.tanggal,
      beratKg: body.beratKg,
      dibuatPada: new Date().toISOString(),
    })
    .returning()

  setResponseStatus(event, 201)
  return { weight: created }
})

