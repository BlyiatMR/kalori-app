import { index, integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const MEAL_TYPES = ['sarapan', 'makan_siang', 'makan_malam', 'camilan'] as const
export type MealType = (typeof MEAL_TYPES)[number]

export const CONSUMPTION_CATEGORIES = ['makanan', 'minuman'] as const
export type ConsumptionCategory = (typeof CONSUMPTION_CATEGORIES)[number]

export const ACTIVITY_LEVELS = ['sedentary', 'light', 'moderate', 'active', 'very_active'] as const
export type ActivityLevel = (typeof ACTIVITY_LEVELS)[number]

export const GOAL_DIRECTIONS = ['turun', 'jaga', 'naik'] as const
export type GoalDirection = (typeof GOAL_DIRECTIONS)[number]

export const GENDERS = ['L', 'P'] as const
export type Gender = (typeof GENDERS)[number]

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  nama: text('nama').notNull(),
  zonaWaktu: text('zona_waktu').notNull().default('Asia/Jakarta'),
  satuanBerat: text('satuan_berat').notNull().default('kg'),
  tampilkanAir: integer('tampilkan_air', { mode: 'boolean' }).notNull().default(true),
  targetAirGelas: integer('target_air_gelas').notNull().default(8),
  targetGulaG: integer('target_gula_g').notNull().default(50),
  tema: text('tema').notNull().default('light'),
  dibuatPada: text('dibuat_pada').notNull(),
})

export const goals = sqliteTable(
  'goals',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    targetKalori: integer('target_kalori').notNull().default(2000),
    usia: integer('usia'),
    jenisKelamin: text('jenis_kelamin').$type<Gender>(),
    tinggiCm: real('tinggi_cm'),
    beratKg: real('berat_kg'),
    targetBeratKg: real('target_berat_kg'),
    aktivitas: text('aktivitas').$type<ActivityLevel>(),
    tujuan: text('tujuan').$type<GoalDirection>(),
    diperbaruiPada: text('diperbarui_pada').notNull(),
  },
  (table) => [uniqueIndex('goals_user_idx').on(table.userId)],
)

export const foods = sqliteTable('foods', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
  nama: text('nama').notNull(),
  kategori: text('kategori').$type<ConsumptionCategory>().notNull().default('makanan'),
  kaloriPerPorsi: integer('kalori_per_porsi').notNull(),
  porsiLabel: text('porsi_label').notNull().default('1 porsi'),
  gulaG: real('gula_g'),
  proteinG: real('protein_g'),
  karboG: real('karbo_g'),
  lemakG: real('lemak_g'),
  favorit: integer('favorit', { mode: 'boolean' }).notNull().default(false),
  perkiraan: integer('perkiraan', { mode: 'boolean' }).notNull().default(false),
  dibuatPada: text('dibuat_pada').notNull(),
})

export const foodFavorites = sqliteTable(
  'food_favorites',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    foodId: integer('food_id')
      .notNull()
      .references(() => foods.id, { onDelete: 'cascade' }),
  },
  (table) => [uniqueIndex('food_favorites_user_food_idx').on(table.userId, table.foodId)],
)

export const entries = sqliteTable(
  'entries',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    foodId: integer('food_id').references(() => foods.id, { onDelete: 'set null' }),
    nama: text('nama').notNull(),
    kategori: text('kategori').$type<ConsumptionCategory>().notNull().default('makanan'),
    kalori: integer('kalori').notNull(),
    porsi: real('porsi').notNull().default(1),
    jenisMakan: text('jenis_makan').$type<MealType>().notNull(),
    tanggal: text('tanggal').notNull(),
    waktu: text('waktu').notNull(),
    gulaG: real('gula_g'),
    proteinG: real('protein_g'),
    karboG: real('karbo_g'),
    lemakG: real('lemak_g'),
    dibuatPada: text('dibuat_pada').notNull(),
  },
  (table) => [index('entries_user_tanggal_idx').on(table.userId, table.tanggal)],
)

export const weights = sqliteTable(
  'weights',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tanggal: text('tanggal').notNull(),
    beratKg: real('berat_kg').notNull(),
    dibuatPada: text('dibuat_pada').notNull(),
  },
  (table) => [index('weights_user_tanggal_idx').on(table.userId, table.tanggal)],
)

export const waterLogs = sqliteTable(
  'water_logs',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tanggal: text('tanggal').notNull(),
    gelas: integer('gelas').notNull().default(0),
  },
  (table) => [uniqueIndex('water_logs_user_tanggal_idx').on(table.userId, table.tanggal)],
)
