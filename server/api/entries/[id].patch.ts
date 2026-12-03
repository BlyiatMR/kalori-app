import { and, eq } from 'drizzle-orm'
import { db } from '../../db'
import { entries } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { apiError, parseBodyWithZod } from '../../utils/http'
import { updateEntrySchema } from '../../utils/validation'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    apiError(400, 'INVALID_ID', 'ID entri tidak valid.')
  }

  const body = await parseBodyWithZod(event, updateEntrySchema)

  const [existing] = await db
    .select()
    .from(entries)
    .where(and(eq(entries.id, id), eq(entries.userId, user.id)))
    .limit(1)

  if (!existing) {
    apiError(404, 'ENTRY_NOT_FOUND', 'Entri tidak ditemukan.')
  }

  const [updated] = await db
    .update(entries)
    .set({
      ...(body.foodId !== undefined ? { foodId: body.foodId } : {}),
      ...(body.nama !== undefined ? { nama: body.nama } : {}),
      ...(body.kategori !== undefined ? { kategori: body.kategori } : {}),
      ...(body.kalori !== undefined ? { kalori: body.kalori } : {}),
      ...(body.porsi !== undefined ? { porsi: body.porsi } : {}),
      ...(body.jenisMakan !== undefined ? { jenisMakan: body.jenisMakan } : {}),
      ...(body.tanggal !== undefined ? { tanggal: body.tanggal } : {}),
      ...(body.waktu !== undefined ? { waktu: body.waktu } : {}),
      ...(body.gulaG !== undefined ? { gulaG: body.gulaG } : {}),
      ...(body.proteinG !== undefined ? { proteinG: body.proteinG } : {}),
      ...(body.karboG !== undefined ? { karboG: body.karboG } : {}),
      ...(body.lemakG !== undefined ? { lemakG: body.lemakG } : {}),
    })
    .where(and(eq(entries.id, id), eq(entries.userId, user.id)))
    .returning()

  return { entry: updated }
})
