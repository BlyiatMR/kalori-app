import { resolveSessionUser, sanitizeUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await resolveSessionUser(event)
  return {
    user: user ? sanitizeUser(user) : null,
  }
})

