import { db } from '../../db'
import { foods } from '../../db/schema'
import { requireAuthenticatedUser } from '../../utils/auth'
import { parseBodyWithZod } from '../../utils/http'
import { createFoodSchema } from '../../utils/validation'

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const body = await parseBodyWithZod(event, createFoodSchema)

  const [created] = await db
    .insert(foods)
    .values({
      userId: user.id,
      nama: body.nama,
      kategori: body.kategori ?? 'makanan',
      kaloriPerPorsi: body.kaloriPerPorsi,
      porsiLabel: body.porsiLabel,
      gulaG: body.gulaG ?? null,
      proteinG: body.proteinG ?? null,
      karboG: body.karboG ?? null,
      lemakG: body.lemakG ?? null,
      favorit: Boolean(body.favorit),
      perkiraan: body.perkiraan ?? false,
      dibuatPada: new Date().toISOString(),
    })
    .returning()

  setResponseStatus(event, 201)
  return {
    food: created
      ? {
          ...created,
          milikSendiri: true,
        }
      : null,
  }
})
