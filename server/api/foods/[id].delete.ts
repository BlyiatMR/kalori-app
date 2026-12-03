import { and, eq } from 'drizzle-orm'
import { db } from '../../db'
import { foods } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { apiError } from '../../utils/http'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    apiError(400, 'INVALID_ID', 'ID makanan tidak valid.')
  }

  const [deleted] = await db
    .delete(foods)
    .where(and(eq(foods.id, id), eq(foods.userId, user.id)))
    .returning()

  if (!deleted) {
    apiError(404, 'FOOD_NOT_FOUND', 'Makanan pribadi tidak ditemukan atau bukan milik Anda.')
  }

  return { deleted }
})

