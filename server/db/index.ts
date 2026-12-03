import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import * as schema from './schema'

function resolveDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL || 'file:./data/kalori.db'
  if (raw.startsWith('file:')) {
    const filePath = raw.slice('file:'.length)
    const absPath = resolve(process.cwd(), filePath)
    mkdirSync(dirname(absPath), { recursive: true })
    return `file:${absPath}`
  }
  return raw
}

const client = createClient({
  url: resolveDatabaseUrl(),
  authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
})

export const db = drizzle(client, { schema })
export { client }

