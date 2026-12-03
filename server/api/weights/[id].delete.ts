import { and, eq } from 'drizzle-orm'
import { db } from '../../db'
import { weights } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { apiError } from '../../utils/http'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    apiError(400, 'INVALID_ID', 'ID catatan berat tidak valid.')
  }

  const [deleted] = await db
    .delete(weights)
    .where(and(eq(weights.id, id), eq(weights.userId, user.id)))
    .returning()

  if (!deleted) {
    apiError(404, 'WEIGHT_NOT_FOUND', 'Catatan berat tidak ditemukan.')
  }

  return { deleted }
})

