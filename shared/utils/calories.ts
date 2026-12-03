import { addDays } from './dates'

export type MealTypeKey = 'sarapan' | 'makan_siang' | 'makan_malam' | 'camilan'
export type ConsumptionCategoryKey = 'makanan' | 'minuman'
export type ActivityKey = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
export type GoalDirectionKey = 'turun' | 'jaga' | 'naik'
export type GenderKey = 'L' | 'P'

export const MEAL_LABELS: Record<MealTypeKey, string> = {
  sarapan: 'Sarapan',
  makan_siang: 'Makan siang',
  makan_malam: 'Makan malam',
  camilan: 'Camilan',
}

export const CATEGORY_LABELS: Record<ConsumptionCategoryKey, string> = {
  makanan: 'Makanan',
  minuman: 'Minuman',
}

export const ACTIVITY_MULTIPLIERS: Record<ActivityKey, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

export const GOAL_ADJUSTMENTS: Record<GoalDirectionKey, number> = {
  turun: -400,
  jaga: 0,
  naik: 400,
}

export interface MifflinInput {
  usia: number
  jenisKelamin: GenderKey
  tinggiCm: number
  beratKg: number
  aktivitas: ActivityKey
  tujuan: GoalDirectionKey
}

export interface MifflinResult {
  bmr: number
  tdee: number
  targetKalori: number
  perluPerhatianMedis: boolean
}

export function calculateMifflinStJeor(input: MifflinInput): MifflinResult {
  const base = 10 * input.beratKg + 6.25 * input.tinggiCm - 5 * input.usia
  const bmr = Math.round(input.jenisKelamin === 'L' ? base + 5 : base - 161)
  const multiplier = ACTIVITY_MULTIPLIERS[input.aktivitas]
  const tdee = Math.round(bmr * multiplier)
  const adjusted = tdee + GOAL_ADJUSTMENTS[input.tujuan]
  const targetKalori = Math.max(800, Math.min(10000, Math.round(adjusted / 10) * 10))
  return {
    bmr,
    tdee,
    targetKalori,
    perluPerhatianMedis: targetKalori < 1200,
  }
}

export interface NutritionBase {
  kaloriPerPorsi: number
  gulaG?: number | null
  proteinG?: number | null
  karboG?: number | null
  lemakG?: number | null
}

export interface ScaledNutrition {
  kalori: number
  gulaG: number | null
  proteinG: number | null
  karboG: number | null
  lemakG: number | null
}

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10
}

export function scaleNutritionByPortion(base: NutritionBase, porsi: number): ScaledNutrition {
  const safePortion = Number.isFinite(porsi) && porsi > 0 ? porsi : 1
  const rawCalories = Math.round(base.kaloriPerPorsi * safePortion)
  const kalori = Math.max(0, Math.min(10000, rawCalories))

  return {
    kalori,
    gulaG: base.gulaG != null ? roundOneDecimal(base.gulaG * safePortion) : null,
    proteinG: base.proteinG != null ? roundOneDecimal(base.proteinG * safePortion) : null,
    karboG: base.karboG != null ? roundOneDecimal(base.karboG * safePortion) : null,
    lemakG: base.lemakG != null ? roundOneDecimal(base.lemakG * safePortion) : null,
  }
}

export interface EntryForSummary {
  kalori: number
  jenisMakan: MealTypeKey
  gulaG?: number | null
  proteinG?: number | null
  karboG?: number | null
  lemakG?: number | null
}

export interface DaySummaryResult {
  totalKalori: number
  targetKalori: number
  sisaKalori: number
  persentase: number
  melewatiTarget: boolean
  totalGulaG: number
  targetGulaG: number
  persentaseGula: number
  melewatiTargetGula: boolean
  perMeal: Record<MealTypeKey, number>
  makro: {
    proteinG: number
    karboG: number
    lemakG: number
    adaData: boolean
  }
}

export function aggregateDayEntries(
  items: EntryForSummary[],
  targetKalori: number,
  targetGulaG = 50,
): DaySummaryResult {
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
  let adaMakro = false

  for (const item of items) {
    totalKalori += item.kalori
    perMeal[item.jenisMakan] += item.kalori
    if (item.gulaG != null) {
      totalGulaG += item.gulaG
    }

    if (item.proteinG != null || item.karboG != null || item.lemakG != null) {
      adaMakro = true
      proteinG += item.proteinG ?? 0
      karboG += item.karboG ?? 0
      lemakG += item.lemakG ?? 0
    }
  }

  const safeTarget = Math.max(1, targetKalori)
  const safeSugarTarget = Math.max(1, targetGulaG)
  const roundedGula = roundOneDecimal(totalGulaG)

  return {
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
      proteinG: roundOneDecimal(proteinG),
      karboG: roundOneDecimal(karboG),
      lemakG: roundOneDecimal(lemakG),
      adaData: adaMakro,
    },
  }
}

export interface DailyTotalRow {
  tanggal: string
  totalKalori: number
}

export interface PeriodSummaryStats {
  totalKalori: number
  rataRataHarian: number
  hariTercatat: number
  hariMelewatiTarget: number
  tertinggi: DailyTotalRow | null
  terendah: DailyTotalRow | null
  seri: DailyTotalRow[]
}

export function aggregatePeriodTotals(
  rows: DailyTotalRow[],
  expectedDates: string[],
  targetKalori: number,
): PeriodSummaryStats {
  const map = new Map<string, number>()
  for (const row of rows) {
    map.set(row.tanggal, (map.get(row.tanggal) ?? 0) + row.totalKalori)
  }

  const seri = expectedDates.map((tanggal) => ({
    tanggal,
    totalKalori: map.get(tanggal) ?? 0,
  }))

  let totalKalori = 0
  let hariTercatat = 0
  let hariMelewatiTarget = 0
  let tertinggi: DailyTotalRow | null = null
  let terendah: DailyTotalRow | null = null

  for (const point of seri) {
    totalKalori += point.totalKalori
    if (point.totalKalori > 0) {
      hariTercatat += 1
      if (!tertinggi || point.totalKalori > tertinggi.totalKalori) {
        tertinggi = point
      }
      if (!terendah || point.totalKalori < terendah.totalKalori) {
        terendah = point
      }
    }
    if (point.totalKalori > targetKalori) {
      hariMelewatiTarget += 1
    }
  }

  return {
    totalKalori,
    rataRataHarian: hariTercatat > 0 ? Math.round(totalKalori / hariTercatat) : 0,
    hariTercatat,
    hariMelewatiTarget,
    tertinggi,
    terendah,
    seri,
  }
}

export function calculateStreak(datesWithEntries: Iterable<string>, referenceDate: string): number {
  const dateSet = new Set(datesWithEntries)
  let cursor = dateSet.has(referenceDate) ? referenceDate : addDays(referenceDate, -1)

  if (!dateSet.has(cursor)) {
    return 0
  }

  let streak = 0
  while (dateSet.has(cursor)) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

export function formatNumberId(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value)
}

export interface EntryTipInput {
  nama: string
  kategori: ConsumptionCategoryKey
  kalori: number
  gulaG: number | null
  totalKaloriSetelah: number
  targetKalori: number
  totalGulaSetelah: number
  targetGulaG: number
  tujuan: GoalDirectionKey | null
}

export function generateEntryTip(input: EntryTipInput): { judul: string; pesan: string } {
  const sisa = input.targetKalori - input.totalKaloriSetelah
  const itemLabel = input.kategori === 'minuman' ? 'Minuman' : 'Makanan'

  if (input.gulaG != null && (input.totalGulaSetelah > input.targetGulaG || input.gulaG >= 15)) {
    if (input.totalGulaSetelah > input.targetGulaG) {
      const lebihGula = Math.round((input.totalGulaSetelah - input.targetGulaG) * 10) / 10
      return {
        judul: `Peringatan batas gula terlewati (${input.totalGulaSetelah} g / ${input.targetGulaG} g)`,
        pesan: `Masukan gula melewati batas harian sebesar ${lebihGula} g. Konsumsi gula berlebih rutin memberatkan kerja ginjal dan memicu lonjakan gula darah — hentikan minuman manis hari ini dan perbanyak air putih.`,
      }
    }
    return {
      judul: `${itemLabel} tercatat (${formatNumberId(input.kalori)} kkal, ${input.gulaG} g gula)`,
      pesan: `Total gula hari ini menjadi ${input.totalGulaSetelah} g dari batas ${input.targetGulaG} g. Imbangi dengan air putih dan pilihan tanpa gula di sesi berikutnya.`,
    }
  }

  if (input.tujuan === 'naik') {
    if (sisa > 0) {
      const pct = Math.round((input.totalKaloriSetelah / Math.max(1, input.targetKalori)) * 100)
      return {
        judul: `${itemLabel} tercatat (${formatNumberId(input.kalori)} kkal)`,
        pesan: `Target menaikkan berat badan terisi ${pct}%. Masih perlu ${formatNumberId(sisa)} kkal lagi hari ini — tambah porsi protein atau camilan padat energi.`,
      }
    }
    return {
      judul: `${itemLabel} tercatat (${formatNumberId(input.kalori)} kkal)`,
      pesan: 'Target kalori surplus untuk menaikkan berat badan sudah tercapai hari ini. Pertahankan konsistensi harian dan cukup minum air.',
    }
  }

  if (input.tujuan === 'turun') {
    if (sisa < 0) {
      return {
        judul: `${itemLabel} tercatat (${formatNumberId(input.kalori)} kkal)`,
        pesan: `Total hari ini melewati target sebesar ${formatNumberId(Math.abs(sisa))} kkal. Lanjutkan pola makan terukur di sesi berikutnya dan perbanyak air putih.`,
      }
    }
    return {
      judul: `${itemLabel} tercatat (${formatNumberId(input.kalori)} kkal)`,
      pesan: `Sisa target hari ini ${formatNumberId(sisa)} kkal. Utamakan protein dan serat pada waktu makan berikutnya agar kenyang lebih stabil.`,
    }
  }

  if (sisa < 0) {
    return {
      judul: `${itemLabel} tercatat (${formatNumberId(input.kalori)} kkal)`,
      pesan: `Total kalori hari ini sudah melewati target (${formatNumberId(input.totalKaloriSetelah)} / ${formatNumberId(input.targetKalori)} kkal).`,
    }
  }

  return {
    judul: `${itemLabel} tercatat (${formatNumberId(input.kalori)} kkal)`,
    pesan: `Sisa kebutuhan hari ini ${formatNumberId(sisa)} kkal. Pastikan jadwal makan teratur dan minum air putih secukupnya.`,
  }
}

export interface DailyAdviceInput {
  totalKalori: number
  targetKalori: number
  tujuan: GoalDirectionKey | null
  waterGelas: number
  targetAirGelas: number
  totalGulaG: number
  targetGulaG: number
}

export interface DailyAdviceResult {
  ringkasanKalori: string
  perintahAir: string
  saranGula: string
  airTerpenuhi: boolean
}

export function generateDailyAdvice(input: DailyAdviceInput): DailyAdviceResult {
  const sisaKalori = input.targetKalori - input.totalKalori
  const sisaAir = Math.max(0, input.targetAirGelas - input.waterGelas)
  const airTerpenuhi = input.waterGelas >= input.targetAirGelas

  let ringkasanKalori = ''
  if (input.totalKalori === 0) {
    ringkasanKalori =
      input.tujuan === 'naik'
        ? `Belum ada asupan hari ini. Target harian untuk menaikkan berat badan adalah ${formatNumberId(input.targetKalori)} kkal — mulai dari sarapan bergizi.`
        : `Belum ada asupan hari ini. Target harianmu ${formatNumberId(input.targetKalori)} kkal — catat makanan atau minuman pertamamu.`
  } else if (input.tujuan === 'naik') {
    if (sisaKalori > 0) {
      ringkasanKalori = `Baru masuk ${formatNumberId(input.totalKalori)} kkal dari target ${formatNumberId(input.targetKalori)} kkal. Perlu ${formatNumberId(sisaKalori)} kkal lagi untuk menjaga surplus kenaikan berat badan.`
    } else {
      ringkasanKalori = `Target surplus ${formatNumberId(input.targetKalori)} kkal hari ini sudah terpenuhi (${formatNumberId(input.totalKalori)} kkal).`
    }
  } else if (sisaKalori < 0) {
    ringkasanKalori = `Total hari ini ${formatNumberId(input.totalKalori)} kkal, melewati target ${formatNumberId(Math.abs(sisaKalori))} kkal.`
  } else if (sisaKalori <= 200) {
    ringkasanKalori = `Mendekati target harian: tersisa ${formatNumberId(sisaKalori)} kkal lagi.`
  } else {
    ringkasanKalori = `Tersisa ${formatNumberId(sisaKalori)} kkal lagi menuju target ${formatNumberId(input.targetKalori)} kkal hari ini.`
  }

  let perintahAir = ''
  if (input.waterGelas === 0) {
    perintahAir = `Minum ${input.targetAirGelas} gelas air putih hari ini. Mulai dengan gelas pertamamu sekarang.`
  } else if (!airTerpenuhi) {
    perintahAir = `Minum ${sisaAir} gelas air putih lagi hari ini sampai target ${input.targetAirGelas} gelas terpenuhi.`
  } else {
    perintahAir = `Target minum ${input.targetAirGelas} gelas air putih hari ini sudah terpenuhi.`
  }

  let saranGula = ''
  if (input.totalGulaG === 0) {
    saranGula = `Belum ada masukan gula tercatat hari ini (batas referensi ${input.targetGulaG} g/hari).`
  } else if (input.totalGulaG > input.targetGulaG) {
    saranGula = `Masukan gula hari ini ${input.totalGulaG} g, melewati batas ${input.targetGulaG} g. Pilih minuman tawar untuk sisa hari ini.`
  } else if (input.totalGulaG >= input.targetGulaG * 0.75) {
    saranGula = `Masukan gula ${input.totalGulaG} g dari batas ${input.targetGulaG} g. Perhatikan gula tambahan di makanan atau minuman berikutnya.`
  } else {
    saranGula = `Masukan gula hari ini ${input.totalGulaG} g dari batas ${input.targetGulaG} g.`
  }

  return {
    ringkasanKalori,
    perintahAir,
    saranGula,
    airTerpenuhi,
  }
}

export type SugarStatusLevel = 'aman' | 'mendekati' | 'melewati'

export interface SugarEntryItem {
  nama: string
  kategori: ConsumptionCategoryKey
  gulaG: number | null
}

export interface SugarConsequenceItem {
  judul: string
  penjelasan: string
}

export interface SugarAnalysisResult {
  status: SugarStatusLevel
  totalGulaG: number
  targetGulaG: number
  selisihG: number
  persentase: number
  gulaDariMinumanG: number
  gulaDariMakananG: number
  kontributorTertinggi: Array<{
    nama: string
    kategori: ConsumptionCategoryKey
    gulaG: number
  }>
  peringatan: string
  konsekuensi: SugarConsequenceItem[]
  solusi: string[]
}

export function analyzeSugarIntake(input: {
  entries: SugarEntryItem[]
  targetGulaG: number
  waterGelas?: number
  targetAirGelas?: number
}): SugarAnalysisResult {
  const targetGulaG = Math.max(1, input.targetGulaG)
  let totalGulaG = 0
  let gulaDariMinumanG = 0
  let gulaDariMakananG = 0

  const byItem = new Map<string, { nama: string; kategori: ConsumptionCategoryKey; gulaG: number }>()

  for (const item of input.entries) {
    const g = item.gulaG ?? 0
    if (g <= 0) continue
    totalGulaG += g
    if (item.kategori === 'minuman') {
      gulaDariMinumanG += g
    } else {
      gulaDariMakananG += g
    }

    const key = `${item.kategori}:${item.nama.toLowerCase()}`
    const existing = byItem.get(key)
    if (existing) {
      existing.gulaG = roundOneDecimal(existing.gulaG + g)
    } else {
      byItem.set(key, {
        nama: item.nama,
        kategori: item.kategori,
        gulaG: roundOneDecimal(g),
      })
    }
  }

  const roundedTotal = roundOneDecimal(totalGulaG)
  const roundedMinuman = roundOneDecimal(gulaDariMinumanG)
  const roundedMakanan = roundOneDecimal(gulaDariMakananG)
  const persentase = Math.round((roundedTotal / targetGulaG) * 100)
  const selisihG = roundOneDecimal(roundedTotal - targetGulaG)

  let status: SugarStatusLevel = 'aman'
  if (roundedTotal > targetGulaG) {
    status = 'melewati'
  } else if (roundedTotal >= targetGulaG * 0.75) {
    status = 'mendekati'
  }

  const kontributorTertinggi = Array.from(byItem.values())
    .sort((a, b) => b.gulaG - a.gulaG)
    .slice(0, 3)

  let peringatan = ''
  if (status === 'melewati') {
    peringatan = `Peringatan: asupan gula hari ini (${roundedTotal} g) melewati batas harian (${targetGulaG} g) sebesar ${selisihG} g.`
  } else if (status === 'mendekati') {
    const sisa = roundOneDecimal(targetGulaG - roundedTotal)
    peringatan = `Perhatian: asupan gula hari ini sudah mencapai ${persentase}% batas harian. Tersisa ${sisa} g lagi sebelum melewati batas ${targetGulaG} g.`
  } else if (roundedTotal === 0) {
    peringatan = `Belum ada masukan gula tercatat hari ini (batas harian ${targetGulaG} g).`
  } else {
    const sisa = roundOneDecimal(targetGulaG - roundedTotal)
    peringatan = `Asupan gula hari ini masih dalam batas (${roundedTotal} g dari ${targetGulaG} g, tersisa ${sisa} g).`
  }

  const konsekuensi: SugarConsequenceItem[] = [
    {
      judul: 'Beban ginjal & risiko batu ginjal',
      penjelasan:
        'Asupan gula berlebih (terutama minuman manis) dalam jangka panjang meningkatkan kadar asam urat, tekanan darah, serta kerja penyaringan ginjal yang berkaitan dengan risiko batu ginjal dan penurunan fungsi ginjal.',
    },
    {
      judul: 'Lonjakan gula darah & resistensi insulin',
      penjelasan:
        'Gula sederhana cepat menaikkan glukosa darah lalu turun drastis, memicu rasa lemas, mudah lapar lagi, dan meningkatkan risiko resistensi insulin serta diabetes tipe 2.',
    },
    {
      judul: 'Penumpukan lemak hati & trigliserida',
      penjelasan:
        'Kelebihan gula yang tidak terpakai diubah di hati menjadi lemak, sehingga berisiko memicu perlemakan hati dan kenaikan kadar trigliserida darah.',
    },
    {
      judul: 'Kerusakan enamel gigi',
      penjelasan:
        'Paparan gula berulang memberi makan bakteri mulut penghasil asam yang mempercepat pengikisan enamel dan gigi berlubang.',
    },
  ]

  const solusi: string[] = []
  if (status === 'melewati' || status === 'mendekati') {
    if (roundedMinuman > roundedMakanan && roundedMinuman > 0) {
      solusi.push(
        `Sebagian besar gula hari ini berasal dari minuman (${roundedMinuman} g). Ganti minuman manis di sisa hari ini dengan air putih, teh tawar, atau kopi tanpa gula.`,
      )
    } else if (roundedMakanan > 0) {
      solusi.push(
        `Pilih makanan utuh tinggi serat dan protein di waktu makan berikutnya untuk memperlambat penyerapan glukosa.`,
      )
    }

    const topItem = kontributorTertinggi[0]
    if (topItem) {
      solusi.push(
        `Penyumbang gula terbesar hari ini adalah "${topItem.nama}" (${topItem.gulaG} g). Untuk hari berikutnya, kurangi porsinya setengah atau minta takaran gula lebih sedikit.`,
      )
    }

    const waterGelas = input.waterGelas ?? 0
    const targetAir = input.targetAirGelas ?? 8
    if (waterGelas < targetAir) {
      solusi.push(
        `Minum ${targetAir - waterGelas} gelas air putih lagi hari ini untuk membantu hidrasi dan mengurangi keinginan mengonsumsi minuman manis.`,
      )
    } else {
      solusi.push(
        'Pertahankan minum air putih yang cukup dan sisipkan jalan kaki ringan 15–20 menit setelah makan untuk membantu tubuh memakai glukosa.',
      )
    }
  } else {
    solusi.push(
      'Utamakan air putih dibanding minuman kemasan atau berpemanis agar kuota gula harian tetap terjaga.',
    )
    solusi.push(
      'Periksa label gula tambahan (gram gula per sajian) setiap kali membeli minuman atau camilan kemasan.',
    )
  }

  return {
    status,
    totalGulaG: roundedTotal,
    targetGulaG,
    selisihG,
    persentase,
    gulaDariMinumanG: roundedMinuman,
    gulaDariMakananG: roundedMakanan,
    kontributorTertinggi,
    peringatan,
    konsekuensi,
    solusi,
  }
}
