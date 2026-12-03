import { migrate } from 'drizzle-orm/libsql/migrator'
import { resolve } from 'node:path'
import { db } from './index'

export async function runMigrations(): Promise<void> {
  await migrate(db, {
    migrationsFolder: resolve(process.cwd(), 'server/db/migrations'),
  })
}

const isMain = process.argv[1]?.includes('migrate')
if (isMain) {
  runMigrations()
    .then(() => {
      process.stdout.write('Migrasi database selesai.\n')
      process.exit(0)
    })
    .catch((err) => {
      process.stderr.write(`Gagal migrasi database: ${String(err)}\n`)
      process.exit(1)
    })
}

