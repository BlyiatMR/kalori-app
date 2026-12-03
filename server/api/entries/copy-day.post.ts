import { and, eq } from 'drizzle-orm'
import { db } from '../../db'
import { entries } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { apiError, parseBodyWithZod } from '../../utils/http'
import { copyDaySchema } from '../../utils/validation'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const body = await parseBodyWithZod(event, copyDaySchema)

  const conditions = [eq(entries.userId, user.id), eq(entries.tanggal, body.fromDate)]
  if (body.jenisMakan) {
    conditions.push(eq(entries.jenisMakan, body.jenisMakan))
  }

  const sourceRows = await db
    .select()
    .from(entries)
    .where(and(...conditions))

  if (sourceRows.length === 0) {
    apiError(404, 'NO_SOURCE_ENTRIES', 'Tidak ada catatan pada hari sumber untuk disalin.')
  }

  const nowIso = new Date().toISOString()
  const inserted = await db
    .insert(entries)
    .values(
      sourceRows.map((row) => ({
        userId: user.id,
        foodId: row.foodId,
        nama: row.nama,
        kategori: row.kategori,
        kalori: row.kalori,
        porsi: row.porsi,
        jenisMakan: row.jenisMakan,
        tanggal: body.toDate,
        waktu: row.waktu,
        gulaG: row.gulaG,
        proteinG: row.proteinG,
        karboG: row.karboG,
        lemakG: row.lemakG,
        dibuatPada: nowIso,
      })),
    )
    .returning()

  setResponseStatus(event, 201)
  return {
    copiedCount: inserted.length,
    entries: inserted,
  }
})
