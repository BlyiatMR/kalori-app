import { and, eq } from 'drizzle-orm'
import { db } from '../../db'
import { foods } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { apiError, parseBodyWithZod } from '../../utils/http'
import { updateFoodSchema } from '../../utils/validation'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    apiError(400, 'INVALID_ID', 'ID makanan tidak valid.')
  }

  const body = await parseBodyWithZod(event, updateFoodSchema)

  const [existing] = await db
    .select()
    .from(foods)
    .where(and(eq(foods.id, id), eq(foods.userId, user.id)))
    .limit(1)

  if (!existing) {
    apiError(404, 'FOOD_NOT_FOUND', 'Item tidak ditemukan atau bukan milik Anda.')
  }

  const [updated] = await db
    .update(foods)
    .set({
      ...(body.nama !== undefined ? { nama: body.nama } : {}),
      ...(body.kategori !== undefined ? { kategori: body.kategori } : {}),
      ...(body.kaloriPerPorsi !== undefined ? { kaloriPerPorsi: body.kaloriPerPorsi } : {}),
      ...(body.porsiLabel !== undefined ? { porsiLabel: body.porsiLabel } : {}),
      ...(body.gulaG !== undefined ? { gulaG: body.gulaG } : {}),
      ...(body.proteinG !== undefined ? { proteinG: body.proteinG } : {}),
      ...(body.karboG !== undefined ? { karboG: body.karboG } : {}),
      ...(body.lemakG !== undefined ? { lemakG: body.lemakG } : {}),
      ...(body.favorit !== undefined ? { favorit: body.favorit } : {}),
      ...(body.perkiraan !== undefined ? { perkiraan: body.perkiraan } : {}),
    })
    .where(and(eq(foods.id, id), eq(foods.userId, user.id)))
    .returning()

  return {
    food: updated ? { ...updated, milikSendiri: true } : null,
  }
})
