import { type Macros, macroDistance } from "@/lib/macros"
import type { Customer, MealItem, MealSlot } from "@/lib/tenants/types"

/**
 * Stable 32-bit FNV-1a hash of a string. Used to deterministically pick
 * a meal from `optionIds` for a given (customer, day, slot) so the same
 * customer always sees the same pick.
 */
function fnv1a(str: string): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619) >>> 0
  }
  return h >>> 0
}

/**
 * Pick a single meal id from a (day, slot)'s `optionIds`. Filters out
 * meals containing any of the customer's allergens; if every option is
 * allergenic, returns `{ mealId: null, needsCustomization: true }` so
 * the kitchen view can flag it.
 *
 * Default picker: deterministic via FNV-1a hash of `${customerId}:${day}:${slot}`
 * so reloads don't reshuffle.
 *
 * Macro-aware picker (C4): if `customer.macroProfile` is set AND
 * `slotsPerDay > 0`, candidates are scored by `macroDistance` against the
 * customer's per-slot target (daily target / slotsPerDay). The lowest
 * distance wins; ties are broken by the same FNV-1a hash so the pick stays
 * deterministic and the same customer keeps seeing the same meal across
 * reloads.
 */
export function pickMealId(
  optionIds: string[],
  customer: Pick<Customer, "id" | "allergens" | "macroProfile">,
  menu: MealItem[],
  day: number,
  slot: MealSlot,
  options: { slotsPerDay?: number } = {}
): { mealId: string | null; needsCustomization: boolean } {
  if (optionIds.length === 0) {
    return { mealId: null, needsCustomization: false }
  }
  const candidates = optionIds
    .map((id) => menu.find((m) => m.id === id))
    .filter((m): m is MealItem => Boolean(m))
    .filter((m) => !m.allergens.some((a) => customer.allergens.includes(a)))
  if (candidates.length === 0) {
    return { mealId: null, needsCustomization: true }
  }
  if (candidates.length === 1) {
    return { mealId: candidates[0]!.id, needsCustomization: false }
  }

  const hashIdx = fnv1a(`${customer.id}:${day}:${slot}`)
  const targetPerSlot = perSlotTarget(customer, options.slotsPerDay)

  if (!targetPerSlot) {
    return {
      mealId: candidates[hashIdx % candidates.length]!.id,
      needsCustomization: false,
    }
  }

  let best = candidates[0]!
  let bestScore = Number.POSITIVE_INFINITY
  for (const meal of candidates) {
    const score = macroDistance(targetPerSlot, mealMacros(meal))
    if (
      score < bestScore ||
      (score === bestScore && stableTiebreak(meal.id, best.id, hashIdx))
    ) {
      best = meal
      bestScore = score
    }
  }
  return { mealId: best.id, needsCustomization: false }
}

function perSlotTarget(
  customer: Pick<Customer, "macroProfile">,
  slotsPerDay: number | undefined
): Macros | null {
  if (!customer.macroProfile || !slotsPerDay || slotsPerDay <= 0) return null
  const t = customer.macroProfile.targets
  return {
    kcal: t.kcal / slotsPerDay,
    protein: t.protein / slotsPerDay,
    carbs: t.carbs / slotsPerDay,
    fat: t.fat / slotsPerDay,
  }
}

function mealMacros(meal: MealItem): Macros {
  return {
    kcal: meal.kcal,
    protein: meal.protein,
    carbs: meal.carbs,
    fat: meal.fat,
  }
}

/**
 * When two candidates tie on macro distance, fall back to the hash so the
 * pick stays deterministic across reloads. Returns true if `candidate`
 * should beat `incumbent` under the current hash slot.
 */
function stableTiebreak(
  candidateId: string,
  incumbentId: string,
  hashIdx: number
): boolean {
  const a = fnv1a(`${incumbentId}:${hashIdx}`)
  const b = fnv1a(`${candidateId}:${hashIdx}`)
  return b < a
}
