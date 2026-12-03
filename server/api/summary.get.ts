import { and, desc, eq, gte, lte, sql } from 'drizzle-orm'
import { db } from '../db'
import { entries, goals, waterLogs } from '../db/schema'
import { requireAuthenticatedUser } from '../utils/auth'
import { apiError } from '../utils/http'
import {
  aggregatePeriodTotals,
  calculateStreak,
  type MealTypeKey,
} from '../../shared/utils/calories'
import {
  formatDateInTimeZone,
  getMonthDates,
  getWeekDates,
} from '../../shared/utils/dates'

const datePattern = /^\d{4}-\d{2}-\d{2}$/

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const query = getQuery(event)

  const range = typeof query.range === 'string' ? query.range : 'day'
  if (!['day', 'week', 'month'].includes(range)) {
    apiError(400, 'INVALID_RANGE', 'Parameter range harus day, week, atau month.')
  }

  const todayUser = formatDateInTimeZone(new Date(), user.zonaWaktu || 'Asia/Jakarta')
  const date = typeof query.date === 'string' && query.date ? query.date : todayUser
  if (!datePattern.test(date)) {
    apiError(400, 'INVALID_DATE', 'Parameter date harus berformat YYYY-MM-DD.')
  }

  const [goalRow] = await db
    .select()
    .from(goals)
    .where(eq(goals.userId, user.id))
    .limit(1)
  const targetKalori = goalRow?.targetKalori ?? 2000
  const targetAirGelas = user.targetAirGelas ?? 8
  const targetGulaG = user.targetGulaG ?? 50
  const tujuan = goalRow?.tujuan ?? null

  const distinctDates = await db
    .selectDistinct({ tanggal: entries.tanggal })
    .from(entries)
    .where(eq(entries.userId, user.id))
    .orderBy(desc(entries.tanggal))
    .limit(365)

  const streak = calculateStreak(
    distinctDates.map((d) => d.tanggal),
    todayUser,
  )

  if (range === 'day') {
    const mealRows = await db
      .select({
        jenisMakan: entries.jenisMakan,
        totalKalori: sql<number>`COALESCE(SUM(${entries.kalori}), 0)`,
        totalGula: sql<number>`COALESCE(SUM(${entries.gulaG}), 0)`,
        totalProtein: sql<number>`COALESCE(SUM(${entries.proteinG}), 0)`,
        totalKarbo: sql<number>`COALESCE(SUM(${entries.karboG}), 0)`,
        totalLemak: sql<number>`COALESCE(SUM(${entries.lemakG}), 0)`,
        makroCount: sql<number>`COUNT(CASE WHEN ${entries.proteinG} IS NOT NULL OR ${entries.karboG} IS NOT NULL OR ${entries.lemakG} IS NOT NULL THEN 1 END)`,
      })
      .from(entries)
      .where(and(eq(entries.userId, user.id), eq(entries.tanggal, date)))
      .groupBy(entries.jenisMakan)

    const perMeal: Record<MealTypeKey, number> = {
      sarapan: 0,
      makan_siang: 0,
      makan_malam: 0,
      camilan: 0,
    }
    let totalKalori = 0
    let totalGulaG = 0
    let proteinG = 0
    let karboG = 0
    let lemakG = 0
    let makroCount = 0

    for (const r of mealRows) {
      const mealVal = Number(r.totalKalori) || 0
      perMeal[r.jenisMakan] = mealVal
      totalKalori += mealVal
      totalGulaG += Number(r.totalGula) || 0
      proteinG += Number(r.totalProtein) || 0
      karboG += Number(r.totalKarbo) || 0
      lemakG += Number(r.totalLemak) || 0
      makroCount += Number(r.makroCount) || 0
    }

    const [waterRow] = await db
      .select()
      .from(waterLogs)
      .where(and(eq(waterLogs.userId, user.id), eq(waterLogs.tanggal, date)))
      .limit(1)

    const safeTarget = Math.max(1, targetKalori)
    const safeSugarTarget = Math.max(1, targetGulaG)
    const roundedGula = Math.round(totalGulaG * 10) / 10

    return {
      range: 'day' as const,
      date,
      today: todayUser,
      targetKalori,
      targetAirGelas,
      targetGulaG,
      tujuan,
      streak,
      waterGelas: waterRow?.gelas ?? 0,
      day: {
        totalKalori,
        targetKalori,
        sisaKalori: targetKalori - totalKalori,
        persentase: Math.min(100, Math.round((totalKalori / safeTarget) * 100)),
        melewatiTarget: totalKalori > targetKalori,
        totalGulaG: roundedGula,
        targetGulaG,
        persentaseGula: Math.min(100, Math.round((roundedGula / safeSugarTarget) * 100)),
        melewatiTargetGula: roundedGula > targetGulaG,
        perMeal,
        makro: {
          proteinG: Math.round(proteinG * 10) / 10,
          karboG: Math.round(karboG * 10) / 10,
          lemakG: Math.round(lemakG * 10) / 10,
          adaData: makroCount > 0,
        },
      },
    }
  }

  if (range === 'week') {
    const weekDates = getWeekDates(date)
    const start = weekDates[0]!
    const end = weekDates[weekDates.length - 1]!

    const rows = await db
      .select({
        tanggal: entries.tanggal,
        totalKalori: sql<number>`COALESCE(SUM(${entries.kalori}), 0)`,
        totalGulaG: sql<number>`COALESCE(SUM(${entries.gulaG}), 0)`,
      })
      .from(entries)
      .where(
        and(eq(entries.userId, user.id), gte(entries.tanggal, start), lte(entries.tanggal, end)),
      )
      .groupBy(entries.tanggal)

    const stats = aggregatePeriodTotals(
      rows.map((r) => ({ tanggal: r.tanggal, totalKalori: Number(r.totalKalori) || 0 })),
      weekDates,
      targetKalori,
    )

    let totalGulaG = 0
    let hariMelewatiGula = 0
    for (const r of rows) {
      const g = Number(r.totalGulaG) || 0
      totalGulaG += g
      if (g > targetGulaG) {
        hariMelewatiGula += 1
      }
    }

    return {
      range: 'week' as const,
      date,
      start,
      end,
      targetKalori,
      targetGulaG,
      streak,
      stats,
      sugarStats: {
        totalGulaG: Math.round(totalGulaG * 10) / 10,
        rataRataGulaHarian:
          stats.hariTercatat > 0 ? Math.round((totalGulaG / stats.hariTercatat) * 10) / 10 : 0,
        hariMelewatiGula,
      },
    }
  }

  const month = getMonthDates(date)
  const rows = await db
    .select({
      tanggal: entries.tanggal,
      totalKalori: sql<number>`COALESCE(SUM(${entries.kalori}), 0)`,
      totalGulaG: sql<number>`COALESCE(SUM(${entries.gulaG}), 0)`,
    })
    .from(entries)
    .where(
      and(
        eq(entries.userId, user.id),
        gte(entries.tanggal, month.start),
        lte(entries.tanggal, month.end),
      ),
    )
    .groupBy(entries.tanggal)

  const stats = aggregatePeriodTotals(
    rows.map((r) => ({ tanggal: r.tanggal, totalKalori: Number(r.totalKalori) || 0 })),
    month.dates,
    targetKalori,
  )

  let totalGulaG = 0
  let hariMelewatiGula = 0
  for (const r of rows) {
    const g = Number(r.totalGulaG) || 0
    totalGulaG += g
    if (g > targetGulaG) {
      hariMelewatiGula += 1
    }
  }

  return {
    range: 'month' as const,
    date,
    start: month.start,
    end: month.end,
    targetKalori,
    targetGulaG,
    streak,
    stats,
    sugarStats: {
      totalGulaG: Math.round(totalGulaG * 10) / 10,
      rataRataGulaHarian:
        stats.hariTercatat > 0 ? Math.round((totalGulaG / stats.hariTercatat) * 10) / 10 : 0,
      hariMelewatiGula,
    },
  }
})
