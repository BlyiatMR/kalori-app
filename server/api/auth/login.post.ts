import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { users } from '../../db/schema'
import { verifyPasswordLocal } from '../../db/seed'
import { sanitizeUser } from '../../utils/auth'
import { apiError, parseBodyWithZod } from '../../utils/http'
import { authLoginSchema } from '../../utils/validation'

export default defineEventHandler(async (event) => {
  const body = await parseBodyWithZod(event, authLoginSchema)
  const email = body.email.toLowerCase()

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (!user) {
    apiError(401, 'INVALID_CREDENTIALS', 'Email atau kata sandi tidak cocok.')
  }

  let valid = false
  if (user.passwordHash.includes(':') && user.passwordHash.split(':')[0]?.length === 32) {
    valid = verifyPasswordLocal(body.password, user.passwordHash)
  } else {
    valid = await verifyPassword(user.passwordHash, body.password)
  }

  if (!valid) {
    apiError(401, 'INVALID_CREDENTIALS', 'Email atau kata sandi tidak cocok.')
  }

  deleteCookie(event, 'kalori_logged_out', { path: '/' })
  await setUserSession(event, {
    user: { id: user.id, email: user.email, nama: user.nama },
  })

  return { user: sanitizeUser(user) }
})

