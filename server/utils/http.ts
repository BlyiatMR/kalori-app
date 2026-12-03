import type { H3Event } from 'h3'
import type { ZodSchema } from 'zod'

export async function parseBodyWithZod<T>(event: H3Event, schema: ZodSchema<T>): Promise<T> {
  const raw = await readBody(event)
  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]
    throw createError({
      statusCode: 400,
      statusMessage: 'VALIDATION_ERROR',
      message: firstIssue?.message || 'Data yang dikirim tidak valid.',
      data: {
        code: 'VALIDATION_ERROR',
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      },
    })
  }
  return parsed.data
}

export function apiError(statusCode: number, code: string, message: string): never {
  throw createError({
    statusCode,
    statusMessage: code,
    message,
    data: { code },
  })
}

