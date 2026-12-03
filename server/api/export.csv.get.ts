import { asc, eq } from 'drizzle-orm'
import { db } from '../db'
import { entries } from '../db/schema'
import { requireAuthenticatedUser } from '../utils/auth'

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value == null) return ''
  const str = String(value)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const rows = await db
    .select()
    .from(entries)
    .where(eq(entries.userId, user.id))
    .orderBy(asc(entries.tanggal), asc(entries.waktu), asc(entries.id))

  const header = 'tanggal,waktu,jenis_makan,kategori,nama,porsi,kalori,gula_g,protein_g,karbo_g,lemak_g'
  const lines = rows.map((row) =>
    [
      escapeCsvCell(row.tanggal),
      escapeCsvCell(row.waktu),
      escapeCsvCell(row.jenisMakan),
      escapeCsvCell(row.kategori),
      escapeCsvCell(row.nama),
      escapeCsvCell(row.porsi),
      escapeCsvCell(row.kalori),
      escapeCsvCell(row.gulaG),
      escapeCsvCell(row.proteinG),
      escapeCsvCell(row.karboG),
      escapeCsvCell(row.lemakG),
    ].join(','),
  )

  const csvContent = `\uFEFF${[header, ...lines].join('\n')}`

  setResponseHeaders(event, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': 'attachment; filename="kalori-riwayat.csv"',
  })
  return csvContent
})
