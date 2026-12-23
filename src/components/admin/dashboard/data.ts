/** Date bucketing for the dashboard. All days and hours are India time (no DST, so fixed offset is exact). */
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

const shift = (iso: string | number | Date) => new Date(new Date(iso).getTime() + IST_OFFSET_MS)

/** YYYY-MM-DD in IST. */
export const dayKey = (iso: string | number | Date) => shift(iso).toISOString().slice(0, 10)

export const hourIST = (iso: string | number | Date) => shift(iso).getUTCHours()

/** One entry per day, oldest first, ending today. */
export function perDay(timestamps: string[], days: number, now: Date) {
  const counts = new Map<string, number>()
  for (const t of timestamps) counts.set(dayKey(t), (counts.get(dayKey(t)) ?? 0) + 1)
  return Array.from({ length: days }, (_, i) => {
    const key = dayKey(now.getTime() - (days - 1 - i) * DAY_MS)
    return { key, count: counts.get(key) ?? 0 }
  })
}

/** grid[slot][weekday]: eight 3-hour slots, weekday 0 = Monday. */
export function heatmap(timestamps: string[]) {
  const grid = Array.from({ length: 8 }, () => Array<number>(7).fill(0))
  for (const t of timestamps) {
    const d = shift(t)
    grid[Math.floor(d.getUTCHours() / 3)][(d.getUTCDay() + 6) % 7] += 1
  }
  return grid
}
