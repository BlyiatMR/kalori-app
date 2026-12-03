import { and, eq } from 'drizzle-orm'
import { db } from '../../db'
import { waterLogs } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { formatDateInTimeZone } from '../../../shared/utils/dates'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const query = getQuery(event)
  const date =
    typeof query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(query.date)
      ? query.date
      : formatDateInTimeZone(new Date(), user.zonaWaktu || 'Asia/Jakarta')

  const [row] = await db
    .select()
    .from(waterLogs)
    .where(and(eq(waterLogs.userId, user.id), eq(waterLogs.tanggal, date)))
    .limit(1)

  return {
    tanggal: date,
    gelas: row?.gelas ?? 0,
  }
})

