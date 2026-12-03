import { z } from 'zod'
import {
  ACTIVITY_LEVELS,
  CONSUMPTION_CATEGORIES,
  GENDERS,
  GOAL_DIRECTIONS,
  MEAL_TYPES,
} from '../db/schema'

const datePattern = /^\d{4}-\d{2}-\d{2}$/
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/

export const createEntrySchema = z.object({
  foodId: z.number().int().positive().nullable().optional(),
  nama: z
    .string({ required_error: 'Nama makanan atau minuman wajib diisi.' })
    .trim()
    .min(1, 'Nama makanan atau minuman wajib diisi.')
    .max(80, 'Nama maksimal 80 karakter.'),
  kategori: z.enum(CONSUMPTION_CATEGORIES).default('makanan'),
  kalori: z
    .number({ invalid_type_error: 'Kalori harus berupa angka bulat.' })
    .int('Kalori harus berupa bilangan bulat.')
    .min(0, 'Kalori minimal 0 kkal.')
    .max(10000, 'Kalori maksimal 10.000 kkal.'),
  porsi: z
    .number({ invalid_type_error: 'Porsi harus berupa angka.' })
    .positive('Porsi harus lebih dari 0.')
    .max(50, 'Porsi maksimal 50.')
    .default(1),
  jenisMakan: z.enum(MEAL_TYPES, {
    errorMap: () => ({ message: 'Jenis waktu makan tidak valid.' }),
  }),
  tanggal: z.string().regex(datePattern, 'Format tanggal harus YYYY-MM-DD.'),
  waktu: z.string().regex(timePattern, 'Format waktu harus HH:mm.').default('12:00'),
  gulaG: z.number().min(0, 'Gula minimal 0 g.').max(500, 'Gula maksimal 500 g.').nullable().optional(),
  proteinG: z.number().min(0).max(1000).nullable().optional(),
  karboG: z.number().min(0).max(1000).nullable().optional(),
  lemakG: z.number().min(0).max(1000).nullable().optional(),
  saveToMyList: z.boolean().optional(),
  kaloriPerPorsiBase: z.number().int().min(0).max(10000).optional(),
  gulaPerPorsiBase: z.number().min(0).max(500).nullable().optional(),
  proteinPerPorsiBase: z.number().min(0).max(1000).nullable().optional(),
  karboPerPorsiBase: z.number().min(0).max(1000).nullable().optional(),
  lemakPerPorsiBase: z.number().min(0).max(1000).nullable().optional(),
})

export const updateEntrySchema = createEntrySchema.partial().refine(
  (obj) => Object.keys(obj).length > 0,
  'Minimal satu kolom harus diubah.',
)

export const copyDaySchema = z.object({
  fromDate: z.string().regex(datePattern, 'Format tanggal asal harus YYYY-MM-DD.'),
  toDate: z.string().regex(datePattern, 'Format tanggal tujuan harus YYYY-MM-DD.'),
  jenisMakan: z.enum(MEAL_TYPES).optional(),
})

export const updateGoalSchema = z.object({
  targetKalori: z
    .number({ invalid_type_error: 'Target kalori harus berupa angka.' })
    .int('Target kalori harus bilangan bulat.')
    .min(500, 'Target kalori minimal 500 kkal.')
    .max(10000, 'Target kalori maksimal 10.000 kkal.'),
  usia: z.number().int().min(10).max(120).nullable().optional(),
  jenisKelamin: z.enum(GENDERS).nullable().optional(),
  tinggiCm: z.number().min(80).max(250).nullable().optional(),
  beratKg: z.number().min(20).max(350).nullable().optional(),
  targetBeratKg: z.number().min(20).max(350).nullable().optional(),
  aktivitas: z.enum(ACTIVITY_LEVELS).nullable().optional(),
  tujuan: z.enum(GOAL_DIRECTIONS).nullable().optional(),
})

export const createFoodSchema = z.object({
  nama: z
    .string({ required_error: 'Nama makanan atau minuman wajib diisi.' })
    .trim()
    .min(1, 'Nama wajib diisi.')
    .max(80, 'Nama maksimal 80 karakter.'),
  kategori: z.enum(CONSUMPTION_CATEGORIES).default('makanan'),
  kaloriPerPorsi: z
    .number({ invalid_type_error: 'Kalori harus berupa angka bulat.' })
    .int('Kalori harus berupa bilangan bulat.')
    .min(0, 'Kalori minimal 0 kkal.')
    .max(10000, 'Kalori maksimal 10.000 kkal.'),
  porsiLabel: z
    .string()
    .trim()
    .min(1, 'Label porsi wajib diisi.')
    .max(60, 'Label porsi maksimal 60 karakter.')
    .default('1 porsi'),
  gulaG: z.number().min(0).max(500).nullable().optional(),
  proteinG: z.number().min(0).max(1000).nullable().optional(),
  karboG: z.number().min(0).max(1000).nullable().optional(),
  lemakG: z.number().min(0).max(1000).nullable().optional(),
  favorit: z.boolean().optional(),
  perkiraan: z.boolean().optional(),
})

export const updateFoodSchema = createFoodSchema.partial()

export const createWeightSchema = z.object({
  tanggal: z.string().regex(datePattern, 'Format tanggal harus YYYY-MM-DD.'),
  beratKg: z
    .number({ invalid_type_error: 'Berat badan harus berupa angka.' })
    .min(20, 'Berat badan minimal 20 kg.')
    .max(350, 'Berat badan maksimal 350 kg.'),
})

export const updateWaterSchema = z.object({
  tanggal: z.string().regex(datePattern, 'Format tanggal harus YYYY-MM-DD.'),
  gelas: z
    .number({ invalid_type_error: 'Jumlah gelas harus angka bulat.' })
    .int('Jumlah gelas harus bilangan bulat.')
    .min(0, 'Jumlah gelas minimal 0.')
    .max(30, 'Jumlah gelas maksimal 30.'),
})

export const updateSettingsSchema = z.object({
  nama: z.string().trim().min(1, 'Nama wajib diisi.').max(60, 'Nama maksimal 60 karakter.').optional(),
  zonaWaktu: z.string().trim().min(1).max(60).optional(),
  satuanBerat: z.enum(['kg', 'lb']).optional(),
  tampilkanAir: z.boolean().optional(),
  targetAirGelas: z.number().int().min(1).max(30).optional(),
  targetGulaG: z.number().int().min(5).max(300).optional(),
  tema: z.enum(['light', 'dark']).optional(),
})

export const authRegisterSchema = z.object({
  nama: z.string().trim().min(1, 'Nama wajib diisi.').max(60, 'Nama maksimal 60 karakter.'),
  email: z.string().trim().email('Format email tidak valid.').max(120),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter.').max(100),
  usia: z.number().int().min(10, 'Usia minimal 10 tahun.').max(120, 'Usia maksimal 120 tahun.'),
  jenisKelamin: z.enum(GENDERS),
  tinggiCm: z.number().min(80, 'Tinggi badan minimal 80 cm.').max(250, 'Tinggi badan maksimal 250 cm.'),
  beratKg: z.number().min(20, 'Berat badan minimal 20 kg.').max(350, 'Berat badan maksimal 350 kg.'),
  targetBeratKg: z.number().min(20).max(350).nullable().optional(),
  aktivitas: z.enum(ACTIVITY_LEVELS).default('moderate'),
  tujuan: z.enum(GOAL_DIRECTIONS).default('naik'),
  targetKalori: z.number().int().min(500).max(10000).optional(),
  targetAirGelas: z.number().int().min(1).max(30).default(8),
  targetGulaG: z.number().int().min(5).max(300).default(50),
  zonaWaktu: z.string().trim().min(1).max(60).default('Asia/Jakarta'),
})

export const authLoginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
})
