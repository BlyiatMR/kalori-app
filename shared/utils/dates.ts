const SHORT_DAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const
const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const

const FULL_MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const

/**
 * Formats a Date into YYYY-MM-DD in the specified IANA timezone.
 * Using explicit timezone prevents late-night meals (e.g. 23:30) from shifting to UTC next day.
 */
export function formatDateInTimeZone(date: Date, timeZone = 'Asia/Jakarta'): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const year = parts.find((p) => p.type === 'year')?.value ?? '1970'
  const month = parts.find((p) => p.type === 'month')?.value ?? '01'
  const day = parts.find((p) => p.type === 'day')?.value ?? '01'
  return `${year}-${month}-${day}`
}

/**
 * Formats a Date into HH:mm (24h) in the specified IANA timezone.
 */
export function formatTimeInTimeZone(date: Date, timeZone = 'Asia/Jakarta'): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const hourRaw = parts.find((p) => p.type === 'hour')?.value ?? '00'
  const hour = hourRaw === '24' ? '00' : hourRaw
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00'
  return `${hour}:${minute}`
}

export function parseDateStr(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(Date.UTC(y || 1970, (m || 1) - 1, d || 1))
}

export function formatDateUTC(date: Date): string {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const d = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDays(dateStr: string, delta: number): string {
  const dt = parseDateStr(dateStr)
  dt.setUTCDate(dt.getUTCDate() + delta)
  return formatDateUTC(dt)
}

export function addMonths(dateStr: string, delta: number): string {
  const dt = parseDateStr(dateStr)
  const day = dt.getUTCDate()
  dt.setUTCDate(1)
  dt.setUTCMonth(dt.getUTCMonth() + delta)
  const daysInTarget = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).getUTCDate()
  dt.setUTCDate(Math.min(day, daysInTarget))
  return formatDateUTC(dt)
}

/**
 * Returns YYYY-MM-DD of Monday for the week containing dateStr.
 */
export function getMondayOfWeek(dateStr: string): string {
  const dt = parseDateStr(dateStr)
  const day = dt.getUTCDay()
  const diff = day === 0 ? -6 : 1 - day
  dt.setUTCDate(dt.getUTCDate() + diff)
  return formatDateUTC(dt)
}

/**
 * Returns 7 YYYY-MM-DD strings starting from Monday.
 */
export function getWeekDates(dateStr: string): string[] {
  const monday = getMondayOfWeek(dateStr)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

export function getMonthDates(dateStr: string): {
  year: number
  month: number
  start: string
  end: string
  dates: string[]
} {
  const dt = parseDateStr(dateStr)
  const year = dt.getUTCFullYear()
  const month = dt.getUTCMonth() + 1
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const dates = Array.from({ length: daysInMonth }, (_, i) => {
    const d = String(i + 1).padStart(2, '0')
    const m = String(month).padStart(2, '0')
    return `${year}-${m}-${d}`
  })
  return {
    year,
    month,
    start: dates[0]!,
    end: dates[dates.length - 1]!,
    dates,
  }
}

export function formatShortDayId(dateStr: string): string {
  const dt = parseDateStr(dateStr)
  return SHORT_DAYS_ID[dt.getUTCDay()] ?? 'Sen'
}

export function formatDateLabelId(dateStr: string): string {
  const dt = parseDateStr(dateStr)
  const dayName = SHORT_DAYS_ID[dt.getUTCDay()]
  const dayNum = dt.getUTCDate()
  const monthName = MONTHS_ID[dt.getUTCMonth()]
  const year = dt.getUTCFullYear()
  return `${dayName}, ${dayNum} ${monthName} ${year}`
}

export function formatMonthYearId(dateStr: string): string {
  const dt = parseDateStr(dateStr)
  return `${FULL_MONTHS_ID[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`
}

export function formatDayMonthShort(dateStr: string): string {
  const dt = parseDateStr(dateStr)
  return `${dt.getUTCDate()} ${MONTHS_ID[dt.getUTCMonth()]}`
}

