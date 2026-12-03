import { client } from '../db'
import { runMigrations } from '../db/migrate'
import { ensureSeedData } from '../db/seed'

let initialized = false

export default defineNitroPlugin(async () => {
  if (initialized) return
  initialized = true
  try {
    await client.execute('PRAGMA journal_mode = WAL;')
    await client.execute('PRAGMA busy_timeout = 5000;')
  } catch {
    // Abaikan jika backend non-SQLite lokal
  }
  await runMigrations()
  await ensureSeedData()
})
