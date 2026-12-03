import { asc, eq } from 'drizzle-orm'
import { db } from '../../db'
import { weights } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const rows = await db
    .select()
    .from(weights)
    .where(eq(weights.userId, user.id))
    .orderBy(asc(weights.tanggal), asc(weights.id))

  return { weights: rows }
})

