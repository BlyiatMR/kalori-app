import type {
  ActivityKey,
  ConsumptionCategoryKey,
  DaySummaryResult,
  GenderKey,
  GoalDirectionKey,
  MealTypeKey,
  PeriodSummaryStats,
} from '../utils/calories'

export interface UserProfile {
  id: number
  email: string
  nama: string
  zonaWaktu: string
  satuanBerat: 'kg' | 'lb'
  tampilkanAir: boolean
  targetAirGelas: number
  targetGulaG: number
  tema: 'light' | 'dark'
}

export interface GoalData {
  id?: number
  userId: number
  targetKalori: number
  usia: number | null
  jenisKelamin: GenderKey | null
  tinggiCm: number | null
  beratKg: number | null
  targetBeratKg: number | null
  aktivitas: ActivityKey | null
  tujuan: GoalDirectionKey | null
  diperbaruiPada: string
}

export interface FoodCatalogItem {
  id: number
  userId: number | null
  nama: string
  kategori: ConsumptionCategoryKey
  kaloriPerPorsi: number
  porsiLabel: string
  gulaG: number | null
  proteinG: number | null
  karboG: number | null
  lemakG: number | null
  favorit: boolean
  perkiraan: boolean
  milikSendiri: boolean
  dibuatPada: string
}

export interface RecentFoodItem {
  foodId: number | null
  nama: string
  kategori: ConsumptionCategoryKey
  kaloriPerPorsi: number
  gulaG: number | null
  proteinG: number | null
  karboG: number | null
  lemakG: number | null
}

export interface FoodEntryItem {
  id: number
  userId: number
  foodId: number | null
  nama: string
  kategori: ConsumptionCategoryKey
  kalori: number
  porsi: number
  jenisMakan: MealTypeKey
  tanggal: string
  waktu: string
  gulaG: number | null
  proteinG: number | null
  karboG: number | null
  lemakG: number | null
  dibuatPada: string
}

export interface DaySummaryApiResponse {
  range: 'day'
  date: string
  today: string
  targetKalori: number
  targetAirGelas: number
  targetGulaG: number
  tujuan: GoalDirectionKey | null
  streak: number
  waterGelas: number
  day: DaySummaryResult
}

export interface PeriodSummaryApiResponse {
  range: 'week' | 'month'
  date: string
  start: string
  end: string
  targetKalori: number
  targetGulaG: number
  streak: number
  stats: PeriodSummaryStats
  sugarStats: {
    totalGulaG: number
    rataRataGulaHarian: number
    hariMelewatiGula: number
  }
}

export interface WeightItem {
  id: number
  userId: number
  tanggal: string
  beratKg: number
  dibuatPada: string
}

export interface OfflineEntryDraft {
  localId: string
  foodId: number | null
  nama: string
  kategori: ConsumptionCategoryKey
  kalori: number
  porsi: number
  jenisMakan: MealTypeKey
  tanggal: string
  waktu: string
  gulaG: number | null
  proteinG: number | null
  karboG: number | null
  lemakG: number | null
  createdAt: string
}
