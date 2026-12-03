import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { entries, foodFavorites, foods, goals, waterLogs, weights } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)

  await db.transaction(async (tx) => {
    await tx.delete(entries).where(eq(entries.userId, user.id))
    await tx.delete(weights).where(eq(weights.userId, user.id))
    await tx.delete(waterLogs).where(eq(waterLogs.userId, user.id))
    await tx.delete(foodFavorites).where(eq(foodFavorites.userId, user.id))
    await tx.delete(foods).where(eq(foods.userId, user.id))
    await tx
      .update(goals)
      .set({ targetKalori: 2000, diperbaruiPada: new Date().toISOString() })
      .where(eq(goals.userId, user.id))
  })

  return { ok: true }
})

