import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { goals, users, weights } from '../../db/schema'
import { sanitizeUser } from '../../utils/auth'
import { apiError, parseBodyWithZod } from '../../utils/http'
import { authRegisterSchema } from '../../utils/validation'
import { calculateMifflinStJeor } from '../../../shared/utils/calories'
import { formatDateInTimeZone } from '../../../shared/utils/dates'

export default defineEventHandler(async (event) => {
  const body = await parseBodyWithZod(event, authRegisterSchema)
  const email = body.email.toLowerCase()

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
  if (existing) {
    apiError(409, 'EMAIL_EXISTS', 'Email tersebut sudah terdaftar. Gunakan email lain atau masuk.')
  }

  const passwordHash = await hashPassword(body.password)
  const now = new Date()
  const nowIso = now.toISOString()

  const calculated = calculateMifflinStJeor({
    usia: body.usia,
    jenisKelamin: body.jenisKelamin,
    tinggiCm: body.tinggiCm,
    beratKg: body.beratKg,
    aktivitas: body.aktivitas ?? 'moderate',
    tujuan: body.tujuan ?? 'naik',
  })

  const targetKalori = body.targetKalori ?? calculated.targetKalori
  const zonaWaktu = body.zonaWaktu || 'Asia/Jakarta'

  const [created] = await db
    .insert(users)
    .values({
      email,
      passwordHash,
      nama: body.nama,
      zonaWaktu,
      satuanBerat: 'kg',
      tampilkanAir: true,
      targetAirGelas: body.targetAirGelas ?? 8,
      targetGulaG: body.targetGulaG ?? 50,
      tema: 'light',
      dibuatPada: nowIso,
    })
    .returning()

  if (!created) {
    apiError(500, 'CREATE_USER_FAILED', 'Gagal membuat akun. Coba lagi.')
  }

  await db.insert(goals).values({
    userId: created.id,
    targetKalori,
    usia: body.usia,
    jenisKelamin: body.jenisKelamin,
    tinggiCm: body.tinggiCm,
    beratKg: body.beratKg,
    targetBeratKg: body.targetBeratKg ?? null,
    aktivitas: body.aktivitas ?? 'moderate',
    tujuan: body.tujuan ?? 'naik',
    diperbaruiPada: nowIso,
  })

  const todayUser = formatDateInTimeZone(now, zonaWaktu)
  await db.insert(weights).values({
    userId: created.id,
    tanggal: todayUser,
    beratKg: body.beratKg,
    dibuatPada: nowIso,
  })

  await setUserSession(event, {
    user: { id: created.id, email: created.email, nama: created.nama },
  })

  setResponseStatus(event, 201)
  return { user: sanitizeUser(created) }
})
