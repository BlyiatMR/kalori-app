import { and, desc, eq, gte, like, lte } from 'drizzle-orm'
import { db } from '../../db'
import { entries, MEAL_TYPES, type MealType } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { apiError } from '../../utils/http'

const datePattern = /^\d{4}-\d{2}-\d{2}$/

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const query = getQuery(event)

  const date = typeof query.date === 'string' ? query.date : undefined
  const from = typeof query.from === 'string' ? query.from : undefined
  const to = typeof query.to === 'string' ? query.to : undefined
  const q = typeof query.q === 'string' ? query.q.trim() : undefined
  const meal = typeof query.meal === 'string' ? query.meal : undefined

  const conditions = [eq(entries.userId, user.id)]

  if (date) {
    if (!datePattern.test(date)) {
      apiError(400, 'INVALID_DATE', 'Parameter date harus berformat YYYY-MM-DD.')
    }
    conditions.push(eq(entries.tanggal, date))
  } else {
    if (from) {
      if (!datePattern.test(from)) {
        apiError(400, 'INVALID_FROM_DATE', 'Parameter from harus berformat YYYY-MM-DD.')
      }
      conditions.push(gte(entries.tanggal, from))
    }
    if (to) {
      if (!datePattern.test(to)) {
        apiError(400, 'INVALID_TO_DATE', 'Parameter to harus berformat YYYY-MM-DD.')
      }
      conditions.push(lte(entries.tanggal, to))
    }
  }

  if (q) {
    conditions.push(like(entries.nama, `%${q}%`))
  }

  if (meal && (MEAL_TYPES as readonly string[]).includes(meal)) {
    conditions.push(eq(entries.jenisMakan, meal as MealType))
  }

  const rows = await db
    .select()
    .from(entries)
    .where(and(...conditions))
    .orderBy(desc(entries.tanggal), desc(entries.waktu), desc(entries.id))
    .limit(500)

  return { entries: rows }
})

