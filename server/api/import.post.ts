import { z } from 'zod'
import { db } from '../db'
import { entries } from '../db/schema'
import { requireAuthenticatedUser } from '../utils/auth'
import { apiError, parseBodyWithZod } from '../utils/http'
import { createEntrySchema } from '../utils/validation'

const importBodySchema = z.object({
  csv: z.string().min(1, 'Isi file CSV tidak boleh kosong.').max(2_000_000, 'File CSV terlalu besar.'),
})

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"'
          i += 1
        } else {
          inQuotes = false
        }
      } else {
        current += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event)
  const body = await parseBodyWithZod(event, importBodySchema)

  const cleanText = body.csv.replace(/^\uFEFF/, '').trim()
  const rawLines = cleanText.split(/\r?\n/).filter((l) => l.trim().length > 0)
  if (rawLines.length < 2) {
    apiError(400, 'EMPTY_CSV', 'CSV harus berisi baris header dan minimal satu baris data.')
  }

  const headers = parseCsvLine(rawLines[0]!).map((h) => h.toLowerCase())
  const idx = {
    tanggal: headers.indexOf('tanggal'),
    waktu: headers.indexOf('waktu'),
    jenisMakan: headers.indexOf('jenis_makan'),
    kategori: headers.indexOf('kategori'),
    nama: headers.indexOf('nama'),
    porsi: headers.indexOf('porsi'),
    kalori: headers.indexOf('kalori'),
    gulaG: headers.indexOf('gula_g'),
    proteinG: headers.indexOf('protein_g'),
    karboG: headers.indexOf('karbo_g'),
    lemakG: headers.indexOf('lemak_g'),
  }

  if (idx.tanggal === -1 || idx.nama === -1 || idx.kalori === -1) {
    apiError(
      400,
      'INVALID_CSV_HEADER',
      'Header CSV minimal harus memuat kolom: tanggal, nama, dan kalori.',
    )
  }

  const toInsert: Array<typeof entries.$inferInsert> = []
  const errors: string[] = []
  const nowIso = new Date().toISOString()

  for (let lineNo = 1; lineNo < rawLines.length; lineNo += 1) {
    const cols = parseCsvLine(rawLines[lineNo]!)
    const parseOptNum = (index: number): number | null => {
      if (index === -1) return null
      const rawVal = cols[index]
      if (!rawVal) return null
      const num = Number(rawVal)
      return Number.isFinite(num) ? num : null
    }

    const rawCat = idx.kategori !== -1 ? cols[idx.kategori]?.toLowerCase() : 'makanan'
    const candidate = {
      tanggal: cols[idx.tanggal] ?? '',
      waktu: idx.waktu !== -1 && cols[idx.waktu] ? cols[idx.waktu] : '12:00',
      jenisMakan:
        idx.jenisMakan !== -1 && cols[idx.jenisMakan] ? cols[idx.jenisMakan] : 'makan_siang',
      kategori: rawCat === 'minuman' ? 'minuman' : 'makanan',
      nama: cols[idx.nama] ?? '',
      porsi: parseOptNum(idx.porsi) ?? 1,
      kalori: Math.round(Number(cols[idx.kalori] ?? 'NaN')),
      gulaG: parseOptNum(idx.gulaG),
      proteinG: parseOptNum(idx.proteinG),
      karboG: parseOptNum(idx.karboG),
      lemakG: parseOptNum(idx.lemakG),
    }

    const validated = createEntrySchema.safeParse(candidate)
    if (!validated.success) {
      errors.push(`Baris ${lineNo + 1}: ${validated.error.issues[0]?.message ?? 'tidak valid'}`)
      continue
    }

    toInsert.push({
      userId: user.id,
      foodId: null,
      nama: validated.data.nama,
      kategori: validated.data.kategori ?? 'makanan',
      kalori: validated.data.kalori,
      porsi: validated.data.porsi,
      jenisMakan: validated.data.jenisMakan,
      tanggal: validated.data.tanggal,
      waktu: validated.data.waktu,
      gulaG: validated.data.gulaG ?? null,
      proteinG: validated.data.proteinG ?? null,
      karboG: validated.data.karboG ?? null,
      lemakG: validated.data.lemakG ?? null,
      dibuatPada: nowIso,
    })
  }

  if (toInsert.length === 0) {
    apiError(400, 'NO_VALID_ROWS', errors[0] || 'Tidak ada baris valid yang dapat diimpor.')
  }

  await db.transaction(async (tx) => {
    await tx.insert(entries).values(toInsert)
  })

  return {
    importedCount: toInsert.length,
    errorCount: errors.length,
    errors: errors.slice(0, 5),
  }
})
