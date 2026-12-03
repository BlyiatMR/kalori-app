import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { users } from '../../db/schema'
import { requireAuthenticatedUser, sanitizeUser } from '../../utils/auth'
import { apiError, parseBodyWithZod } from '../../utils/http'
import { updateSettingsSchema } from '../../utils/validation'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const body = await parseBodyWithZod(event, updateSettingsSchema)

  if (body.zonaWaktu) {
    try {
      new Intl.DateTimeFormat('en-CA', { timeZone: body.zonaWaktu })
    } catch {
      apiError(400, 'INVALID_TIMEZONE', 'Zona waktu IANA tidak dikenali (contoh: Asia/Jakarta).')
    }
  }

  const [updated] = await db
    .update(users)
    .set({
      ...(body.nama !== undefined ? { nama: body.nama } : {}),
      ...(body.zonaWaktu !== undefined ? { zonaWaktu: body.zonaWaktu } : {}),
      ...(body.satuanBerat !== undefined ? { satuanBerat: body.satuanBerat } : {}),
      ...(body.tampilkanAir !== undefined ? { tampilkanAir: body.tampilkanAir } : {}),
      ...(body.targetAirGelas !== undefined ? { targetAirGelas: body.targetAirGelas } : {}),
      ...(body.targetGulaG !== undefined ? { targetGulaG: body.targetGulaG } : {}),
      ...(body.tema !== undefined ? { tema: body.tema } : {}),
    })
    .where(eq(users.id, user.id))
    .returning()

  return { settings: updated ? sanitizeUser(updated) : sanitizeUser(user) }
})
