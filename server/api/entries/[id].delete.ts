import { and, eq } from 'drizzle-orm'
import { db } from '../../db'
import { entries } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { apiError } from '../../utils/http'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    apiError(400, 'INVALID_ID', 'ID entri tidak valid.')
  }

  const [deleted] = await db
    .delete(entries)
    .where(and(eq(entries.id, id), eq(entries.userId, user.id)))
    .returning()

  if (!deleted) {
    apiError(404, 'ENTRY_NOT_FOUND', 'Entri makanan tidak ditemukan.')
  }

  return { deleted }
})

