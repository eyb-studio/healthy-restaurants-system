import type { MealSlot, ScheduleEntry } from "@/lib/tenants/types"

/**
 * Look up the options the kitchen has scheduled for a given (date, slot).
 * When the exact date is missing, walks back day-by-day up to
 * `maxFallbackDays` looking for the same slot. Returns:
 *
 *   - `{ optionIds, source: "exact" }` — kitchen explicitly scheduled it
 *   - `{ optionIds, source: "fallback", fallbackDate }` — pulled from an
 *      earlier date because the kitchen hasn't filled the target yet
 *   - `{ optionIds: [], source: "missing" }` — nothing within window
 */
export function lookupSchedule(
  schedule: ScheduleEntry[],
  isoDate: string,
  slot: MealSlot,
  maxFallbackDays = 30
): {
  optionIds: string[]
  source: "exact" | "fallback" | "missing"
  fallbackDate?: string
} {
  const exact = schedule.find((e) => e.date === isoDate && e.slot === slot)
  if (exact) return { optionIds: exact.optionIds, source: "exact" }

  // Build a date→entry index just for this slot to walk backwards efficiently.
  const sameSlot = schedule
    .filter((e) => e.slot === slot && e.date < isoDate)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
  if (sameSlot.length === 0) {
    return { optionIds: [], source: "missing" }
  }
  const target = new Date(`${isoDate}T00:00:00Z`).getTime()
  const cutoff = target - maxFallbackDays * 86_400_000
  const candidate = sameSlot.find((e) => {
    const t = new Date(`${e.date}T00:00:00Z`).getTime()
    return t >= cutoff
  })
  if (!candidate) return { optionIds: [], source: "missing" }
  return {
    optionIds: candidate.optionIds,
    source: "fallback",
    fallbackDate: candidate.date,
  }
}

/** Add `days` to an ISO `YYYY-MM-DD` date (UTC-stable). */
export function addIsoDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Today as ISO `YYYY-MM-DD` (UTC-stable for demo). */
export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}
