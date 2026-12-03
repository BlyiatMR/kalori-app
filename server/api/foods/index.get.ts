import { and, desc, eq, like } from 'drizzle-orm'
import { db } from '../../db'
import { entries, foods } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const query = getQuery(event)
  const q = typeof query.q === 'string' ? query.q.trim() : ''

  const whereClause = q
    ? and(eq(foods.userId, user.id), like(foods.nama, `%${q}%`))
    : eq(foods.userId, user.id)

  const [foodRows, recentEntryRows] = await Promise.all([
    db.select().from(foods).where(whereClause).orderBy(foods.nama),
    db
      .select({
        foodId: entries.foodId,
        nama: entries.nama,
        kategori: entries.kategori,
        kalori: entries.kalori,
        porsi: entries.porsi,
        gulaG: entries.gulaG,
        proteinG: entries.proteinG,
        karboG: entries.karboG,
        lemakG: entries.lemakG,
      })
      .from(entries)
      .where(eq(entries.userId, user.id))
      .orderBy(desc(entries.id))
      .limit(40),
  ])

  const mergedFoods = foodRows.map((f) => ({
    ...f,
    milikSendiri: true,
  }))

  const seenRecent = new Set<string>()
  const recent: Array<{
    foodId: number | null
    nama: string
    kategori: 'makanan' | 'minuman'
    kaloriPerPorsi: number
    gulaG: number | null
    proteinG: number | null
    karboG: number | null
    lemakG: number | null
  }> = []

  for (const item of recentEntryRows) {
    const key = `${item.kategori}:${item.nama.toLowerCase()}`
    if (seenRecent.has(key)) continue
    seenRecent.add(key)
    const porsiSafe = item.porsi > 0 ? item.porsi : 1
    recent.push({
      foodId: item.foodId,
      nama: item.nama,
      kategori: item.kategori,
      kaloriPerPorsi: Math.round(item.kalori / porsiSafe),
      gulaG: item.gulaG != null ? Math.round((item.gulaG / porsiSafe) * 10) / 10 : null,
      proteinG: item.proteinG != null ? Math.round((item.proteinG / porsiSafe) * 10) / 10 : null,
      karboG: item.karboG != null ? Math.round((item.karboG / porsiSafe) * 10) / 10 : null,
      lemakG: item.lemakG != null ? Math.round((item.lemakG / porsiSafe) * 10) / 10 : null,
    })
    if (recent.length >= 12) break
  }

  return {
    foods: mergedFoods,
    recent,
  }
})
