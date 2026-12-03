import { and, eq } from 'drizzle-orm'
import { db } from '../../db'
import { waterLogs } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { parseBodyWithZod } from '../../utils/http'
import { updateWaterSchema } from '../../utils/validation'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const body = await parseBodyWithZod(event, updateWaterSchema)

  const [existing] = await db
    .select()
    .from(waterLogs)
    .where(and(eq(waterLogs.userId, user.id), eq(waterLogs.tanggal, body.tanggal)))
    .limit(1)

  if (existing) {
    const [updated] = await db
      .update(waterLogs)
      .set({ gelas: body.gelas })
      .where(and(eq(waterLogs.id, existing.id), eq(waterLogs.userId, user.id)))
      .returning()

    return { tanggal: body.tanggal, gelas: updated?.gelas ?? body.gelas }
  }

  const [created] = await db
    .insert(waterLogs)
    .values({
      userId: user.id,
      tanggal: body.tanggal,
      gelas: body.gelas,
    })
    .returning()

  return { tanggal: body.tanggal, gelas: created?.gelas ?? body.gelas }
})

