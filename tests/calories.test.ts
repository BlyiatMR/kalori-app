import { describe, expect, it } from 'vitest'
import {
  aggregateDayEntries,
  aggregatePeriodTotals,
  analyzeSugarIntake,
  calculateMifflinStJeor,
  calculateStreak,
  generateDailyAdvice,
  generateEntryTip,
  scaleNutritionByPortion,
} from '../shared/utils/calories'
import {
  formatDateInTimeZone,
  formatTimeInTimeZone,
  getMonthDates,
  getWeekDates,
} from '../shared/utils/dates'

describe('calculateMifflinStJeor', () => {
  it('menghitung BMR, TDEE, dan target kalori pria dengan tujuan turun berat', () => {
    const res = calculateMifflinStJeor({
      usia: 28,
      jenisKelamin: 'L',
      tinggiCm: 170,
      beratKg: 70,
      aktivitas: 'moderate',
      tujuan: 'turun',
    })
    expect(res.bmr).toBe(1628)
    expect(res.tdee).toBe(2523)
    expect(res.targetKalori).toBe(2120)
    expect(res.perluPerhatianMedis).toBe(false)
  })

  it('menghitung target surplus untuk tujuan menaikkan berat badan', () => {
    const res = calculateMifflinStJeor({
      usia: 24,
      jenisKelamin: 'L',
      tinggiCm: 172,
      beratKg: 54,
      aktivitas: 'moderate',
      tujuan: 'naik',
    })
    // BMR = 540 + 1075 - 120 + 5 = 1500
    // TDEE = 1500 * 1.55 = 2325
    // Target = 2325 + 400 = 2725 -> 2730
    expect(res.bmr).toBe(1500)
    expect(res.tdee).toBe(2325)
    expect(res.targetKalori).toBe(2730)
  })

  it('menandai perluPerhatianMedis jika hasil target di bawah 1200 kkal', () => {
    const res = calculateMifflinStJeor({
      usia: 55,
      jenisKelamin: 'P',
      tinggiCm: 150,
      beratKg: 45,
      aktivitas: 'sedentary',
      tujuan: 'turun',
    })
    expect(res.targetKalori).toBeLessThan(1200)
    expect(res.perluPerhatianMedis).toBe(true)
  })
})

describe('scaleNutritionByPortion', () => {
  it('mengalikan kalori, gula, dan makro sesuai porsi', () => {
    const base = {
      kaloriPerPorsi: 205,
      gulaG: 12.5,
      proteinG: 4.2,
      karboG: 44.5,
      lemakG: 0.4,
    }
    expect(scaleNutritionByPortion(base, 0.5)).toEqual({
      kalori: 103,
      gulaG: 6.3,
      proteinG: 2.1,
      karboG: 22.3,
      lemakG: 0.2,
    })
    expect(scaleNutritionByPortion(base, 2)).toEqual({
      kalori: 410,
      gulaG: 25,
      proteinG: 8.4,
      karboG: 89,
      lemakG: 0.8,
    })
  })
})

describe('aggregateDayEntries', () => {
  it('menghitung total kalori, total gula, sisa, subtotal per waktu makan, dan makro', () => {
    const summary = aggregateDayEntries(
      [
        { kalori: 350, jenisMakan: 'sarapan', gulaG: 8, proteinG: 8, karboG: 50, lemakG: 12 },
        { kalori: 550, jenisMakan: 'makan_siang', gulaG: 4, proteinG: 32, karboG: 55, lemakG: 18 },
        { kalori: 420, jenisMakan: 'makan_malam', gulaG: 18 },
        { kalori: 120, jenisMakan: 'camilan', gulaG: 12 },
      ],
      2000,
      50,
    )

    expect(summary.totalKalori).toBe(1440)
    expect(summary.sisaKalori).toBe(560)
    expect(summary.totalGulaG).toBe(42)
    expect(summary.persentaseGula).toBe(84)
    expect(summary.melewatiTargetGula).toBe(false)
    expect(summary.perMeal).toEqual({
      sarapan: 350,
      makan_siang: 550,
      makan_malam: 420,
      camilan: 120,
    })
  })
})

describe('tips & perintah air harian', () => {
  it('memberikan perintah sisa gelas air sampai target terpenuhi', () => {
    const belum = generateDailyAdvice({
      totalKalori: 900,
      targetKalori: 2400,
      tujuan: 'naik',
      waterGelas: 3,
      targetAirGelas: 8,
      totalGulaG: 18,
      targetGulaG: 50,
    })
    expect(belum.airTerpenuhi).toBe(false)
    expect(belum.perintahAir).toContain('Minum 5 gelas air putih lagi')

    const selesai = generateDailyAdvice({
      totalKalori: 2500,
      targetKalori: 2400,
      tujuan: 'naik',
      waterGelas: 8,
      targetAirGelas: 8,
      totalGulaG: 55,
      targetGulaG: 50,
    })
    expect(selesai.airTerpenuhi).toBe(true)
    expect(selesai.perintahAir).toContain('sudah terpenuhi')
    expect(selesai.saranGula).toContain('melewati batas')
  })

  it('menghasilkan tips khusus tiap memasukkan kalori dan gula', () => {
    const tipGula = generateEntryTip({
      nama: 'Es teh manis',
      kategori: 'minuman',
      kalori: 120,
      gulaG: 22,
      totalKaloriSetelah: 800,
      targetKalori: 2400,
      totalGulaSetelah: 30,
      targetGulaG: 50,
      tujuan: 'naik',
    })
    expect(tipGula.judul).toContain('22 g gula')
    expect(tipGula.pesan).toContain('30 g')

    const tipNaik = generateEntryTip({
      nama: 'Nasi ayam',
      kategori: 'makanan',
      kalori: 550,
      gulaG: 2,
      totalKaloriSetelah: 1200,
      targetKalori: 2400,
      totalGulaSetelah: 10,
      targetGulaG: 50,
      tujuan: 'naik',
    })
    expect(tipNaik.pesan).toContain('1.200 kkal lagi')
  })
})

describe('aggregatePeriodTotals & batas hari', () => {
  it('menghitung statistik mingguan dimulai dari Senin', () => {
    const weekDates = getWeekDates('2026-12-03')
    expect(weekDates[0]).toBe('2026-11-30')
    expect(weekDates[6]).toBe('2026-12-06')

    const stats = aggregatePeriodTotals(
      [
        { tanggal: '2026-11-30', totalKalori: 1800 },
        { tanggal: '2026-12-01', totalKalori: 2150 },
      ],
      weekDates,
      2000,
    )
    expect(stats.totalKalori).toBe(3950)
    expect(stats.rataRataHarian).toBe(1975)
    expect(stats.hariMelewatiTarget).toBe(1)
  })

  it('menghitung rentang bulanan', () => {
    const month = getMonthDates('2026-12-03')
    expect(month.start).toBe('2026-12-01')
    expect(month.end).toBe('2026-12-31')
  })

  it('menangani entri pukul 23:30 menurut zona waktu pengguna', () => {
    const nyLateNight = new Date('2026-12-04T04:30:00Z')
    expect(formatDateInTimeZone(nyLateNight, 'America/New_York')).toBe('2026-12-03')
    expect(formatTimeInTimeZone(nyLateNight, 'America/New_York')).toBe('23:30')
  })

  it('menghitung streak dengan benar', () => {
    expect(calculateStreak(['2026-12-02', '2026-12-03'], '2026-12-03')).toBe(2)
    expect(calculateStreak([], '2026-12-03')).toBe(0)
  })
})

describe('analyzeSugarIntake', () => {
  it('mendeteksi status melewati batas, konsekuensi ginjal, dan solusi spesifik minuman manis', () => {
    const res = analyzeSugarIntake({
      entries: [
        { nama: 'Kopi susu gula aren', kategori: 'minuman', gulaG: 26 },
        { nama: 'Es teh manis', kategori: 'minuman', gulaG: 22 },
        { nama: 'Roti coklat', kategori: 'makanan', gulaG: 14 },
      ],
      targetGulaG: 50,
      waterGelas: 4,
      targetAirGelas: 8,
    })

    expect(res.status).toBe('melewati')
    expect(res.totalGulaG).toBe(62)
    expect(res.selisihG).toBe(12)
    expect(res.gulaDariMinumanG).toBe(48)
    expect(res.gulaDariMakananG).toBe(14)
    expect(res.kontributorTertinggi[0]?.nama).toBe('Kopi susu gula aren')
    expect(res.peringatan).toContain('melewati batas harian')
    expect(res.konsekuensi.some((k) => k.judul.toLowerCase().includes('ginjal'))).toBe(true)
    expect(res.solusi.some((s) => s.includes('minuman (48 g)'))).toBe(true)
    expect(res.solusi.some((s) => s.includes('4 gelas air putih lagi'))).toBe(true)
  })

  it('menampilkan status aman saat gula di bawah 75% batas harian', () => {
    const res = analyzeSugarIntake({
      entries: [{ nama: 'Buah potong', kategori: 'makanan', gulaG: 10 }],
      targetGulaG: 50,
    })
    expect(res.status).toBe('aman')
    expect(res.persentase).toBe(20)
  })

  it('memberikan peringatan batas gula terlewati di generateEntryTip', () => {
    const tip = generateEntryTip({
      nama: 'Boba brown sugar',
      kategori: 'minuman',
      kalori: 380,
      gulaG: 35,
      totalKaloriSetelah: 1500,
      targetKalori: 2200,
      totalGulaSetelah: 60,
      targetGulaG: 50,
      tujuan: 'naik',
    })
    expect(tip.judul).toContain('Peringatan batas gula terlewati')
    expect(tip.pesan).toContain('ginjal')
  })
})
