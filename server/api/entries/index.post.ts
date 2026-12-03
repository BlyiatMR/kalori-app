import { and, eq, sql } from 'drizzle-orm'
import { db } from '../../db'
import { entries, foods, goals } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { parseBodyWithZod } from '../../utils/http'
import { createEntrySchema } from '../../utils/validation'
import { generateEntryTip } from '../../../shared/utils/calories'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const body = await parseBodyWithZod(event, createEntrySchema)
  const nowIso = new Date().toISOString()

  let foodId = body.foodId ?? null
  if (body.saveToMyList && !foodId) {
    const [savedFood] = await db
      .insert(foods)
      .values({
        userId: user.id,
        nama: body.nama,
        kategori: body.kategori ?? 'makanan',
        kaloriPerPorsi: body.kaloriPerPorsiBase ?? body.kalori,
        porsiLabel: '1 porsi',
        gulaG: body.gulaPerPorsiBase !== undefined ? body.gulaPerPorsiBase : (body.gulaG ?? null),
        proteinG:
          body.proteinPerPorsiBase !== undefined ? body.proteinPerPorsiBase : (body.proteinG ?? null),
        karboG:
          body.karboPerPorsiBase !== undefined ? body.karboPerPorsiBase : (body.karboG ?? null),
        lemakG:
          body.lemakPerPorsiBase !== undefined ? body.lemakPerPorsiBase : (body.lemakG ?? null),
        favorit: false,
        perkiraan: false,
        dibuatPada: nowIso,
      })
      .returning({ id: foods.id })

    if (savedFood) {
      foodId = savedFood.id
    }
  }

  const [created] = await db
    .insert(entries)
    .values({
      userId: user.id,
      foodId,
      nama: body.nama,
      kategori: body.kategori ?? 'makanan',
      kalori: body.kalori,
      porsi: body.porsi ?? 1,
      jenisMakan: body.jenisMakan,
      tanggal: body.tanggal,
      waktu: body.waktu ?? '12:00',
      gulaG: body.gulaG ?? null,
      proteinG: body.proteinG ?? null,
      karboG: body.karboG ?? null,
      lemakG: body.lemakG ?? null,
      dibuatPada: nowIso,
    })
    .returning()

  const [[dayTotals], [goalRow]] = await Promise.all([
    db
      .select({
        totalKalori: sql<number>`COALESCE(SUM(${entries.kalori}), 0)`,
        totalGulaG: sql<number>`COALESCE(SUM(${entries.gulaG}), 0)`,
      })
      .from(entries)
      .where(and(eq(entries.userId, user.id), eq(entries.tanggal, body.tanggal))),
    db.select().from(goals).where(eq(goals.userId, user.id)).limit(1),
  ])

  const tip = generateEntryTip({
    nama: body.nama,
    kategori: body.kategori ?? 'makanan',
    kalori: body.kalori,
    gulaG: body.gulaG ?? null,
    totalKaloriSetelah: Number(dayTotals?.totalKalori) || body.kalori,
    targetKalori: goalRow?.targetKalori ?? 2000,
    totalGulaSetelah: Math.round((Number(dayTotals?.totalGulaG) || 0) * 10) / 10,
    targetGulaG: user.targetGulaG ?? 50,
    tujuan: goalRow?.tujuan ?? null,
  })

  setResponseStatus(event, 201)
  return { entry: created, tip }
})
