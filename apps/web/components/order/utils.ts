import type { CustomerMacroPlan, Macros } from "@/lib/macros"
import { pickMealId } from "@/lib/plan-pick"
import {
  applyPortion,
  chooseAssignmentForTarget,
  type ScaledPortion,
} from "@/lib/portion-scale"
import { addIsoDays, lookupSchedule } from "@/lib/schedule"
import type {
  Allergen,
  Ingredient,
  MealItem,
  MealSlot,
  Package,
  ScheduleEntry,
  Tenant,
} from "@/lib/tenants/types"

export type SubscriptionType = "one-time" | "recurring"
export type FulfillmentType = "delivery" | "pickup"

export type MealEntry = {
  index: number
  day: number
  /** ISO `YYYY-MM-DD` delivery date this entry resolves to. */
  date: string
  slot: MealSlot
  /** The recipe at its default portion. Macros here are the recipe's
   *  baseline; for custom-macro customers, use `portion.macros` for what
   *  the customer actually receives. */
  meal: MealItem
  swapped: boolean
  flags: CustomizeFlags
  note: string
  /**
   * `"exact"` when the kitchen has scheduled this date+slot, `"fallback"` when
   * the resolver had to reuse an earlier scheduled date because the target is
   * unscheduled, `"missing"` if nothing was found within the fallback window.
   */
  scheduleSource: "exact" | "fallback" | "missing"
  /** The earlier date the fallback was pulled from, if applicable. */
  fallbackDate?: string
  /**
   * Per-customer portion sizing for custom-macro plans. Undefined when the
   * customer has no `macroProfile` — display layer should use the recipe
   * defaults on `meal` in that case.
   */
  portion?: ScaledPortion
}

export type CustomizeFlags = {
  noNuts: boolean
  noDairy: boolean
  lessSpice: boolean
}

export const SLOT_ORDER: MealSlot[] = [
  "breakfast",
  "lunch",
  "extra",
  "dinner",
  "snack",
]

export const NOTE_MAX_LENGTH = 200

export type OrderOverride = {
  swappedMealId?: string
  flags?: CustomizeFlags
  note?: string
}

export type ResolvePicker = {
  id: string
  allergens: Allergen[]
  macroProfile: CustomerMacroPlan | null
}

/**
 * Resolve a customer/order's meal calendar by walking the package's day
 * range starting from `startIsoDate` and looking up each (date, slot) cell
 * in the tenant's master `schedule`. Unscheduled cells fall back to the
 * most recent prior scheduled date for the same slot.
 *
 * The `index` on each entry is stable across reloads as long as the
 * package's `durationDays` and `mealSlots` don't change — useful as a key
 * for per-entry overrides (swap / flags / note).
 */
export function resolveMeals(
  pkg: Package,
  menu: MealItem[],
  schedule: ScheduleEntry[],
  startIsoDate: string,
  overrides: Record<number, OrderOverride>,
  picker?: ResolvePicker,
  ingredients: Ingredient[] = []
): MealEntry[] {
  const out: MealEntry[] = []
  // Portion scaling kicks in whenever the customer has a macro plan,
  // regardless of whether the package is flagged customMacro — the system
  // should help anyone with a target hit it.
  const wantsPortioning = Boolean(picker?.macroProfile)
  const dailyTarget = picker?.macroProfile?.targets ?? null
  const slotsPerDay = pkg.mealSlots.length

  for (let day = 1; day <= pkg.durationDays; day++) {
    const isoDate = addIsoDays(startIsoDate, day - 1)

    // Greedy running-total optimisation: each slot is scored against the
    // *remaining* daily target divided by remaining slots, so earlier
    // under/over-shoots get compensated for by later slot picks. Without
    // this, the picker locks every slot to the same recipe and can't reach
    // the day's totals when individual recipes are too light or too heavy.
    const dayAccum: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0 }

    for (let s = 0; s < slotsPerDay; s++) {
      const slot = pkg.mealSlots[s]!
      const lookup = lookupSchedule(schedule, isoDate, slot)
      const optionIds = lookup.optionIds
      const index = (day - 1) * slotsPerDay + s
      const override = overrides[index]

      let defaultMealId: string | undefined
      if (picker) {
        const pick = pickMealId(
          optionIds,
          {
            id: picker.id,
            allergens: picker.allergens,
            macroProfile: picker.macroProfile ?? undefined,
          },
          menu,
          day,
          slot,
          { slotsPerDay }
        )
        defaultMealId = pick.mealId ?? optionIds[0]
      } else {
        defaultMealId = optionIds[0]
      }

      const mealId = override?.swappedMealId ?? defaultMealId
      const meal = mealId
        ? (menu.find((m) => m.id === mealId) ??
          (defaultMealId
            ? menu.find((m) => m.id === defaultMealId)
            : undefined))
        : undefined
      if (!meal) continue

      let portion: ScaledPortion | undefined
      if (wantsPortioning && dailyTarget) {
        const slotsLeft = slotsPerDay - s
        const remaining: Macros = {
          kcal: (dailyTarget.kcal - dayAccum.kcal) / slotsLeft,
          protein: (dailyTarget.protein - dayAccum.protein) / slotsLeft,
          carbs: (dailyTarget.carbs - dayAccum.carbs) / slotsLeft,
          fat: (dailyTarget.fat - dayAccum.fat) / slotsLeft,
        }
        const choice = chooseAssignmentForTarget(meal, ingredients, remaining)
        portion = applyPortion(meal, ingredients, choice.assignment)
        dayAccum.kcal += portion.macros.kcal
        dayAccum.protein += portion.macros.protein
        dayAccum.carbs += portion.macros.carbs
        dayAccum.fat += portion.macros.fat
      }

      out.push({
        index,
        day,
        date: isoDate,
        slot,
        meal,
        swapped: Boolean(override?.swappedMealId),
        flags: override?.flags ?? {
          noNuts: false,
          noDairy: false,
          lessSpice: false,
        },
        note: override?.note ?? "",
        scheduleSource: lookup.source,
        fallbackDate: lookup.fallbackDate,
        portion,
      })
    }
  }
  return out
}

export function groupByDay(entries: MealEntry[]): MealEntry[][] {
  const days = new Map<number, MealEntry[]>()
  for (const entry of entries) {
    const list = days.get(entry.day) ?? []
    list.push(entry)
    days.set(entry.day, list)
  }
  for (const list of days.values()) {
    list.sort(
      (a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot)
    )
  }
  return Array.from(days.entries())
    .sort(([a], [b]) => a - b)
    .map(([, list]) => list)
}

export function computeMacros(entries: MealEntry[]) {
  const totals = entries.reduce(
    (acc, entry) => {
      const m = entry.portion?.macros ?? entry.meal
      acc.kcal += m.kcal
      acc.protein += m.protein
      acc.carbs += m.carbs
      acc.fat += m.fat
      return acc
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  )
  const days = new Set(entries.map((e) => e.day)).size || 1
  return {
    total: totals,
    perDay: {
      kcal: Math.round(totals.kcal / days),
      protein: Math.round(totals.protein / days),
      carbs: Math.round(totals.carbs / days),
      fat: Math.round(totals.fat / days),
    },
    days,
  }
}

export function getAlternatives(
  meal: MealItem,
  menu: MealItem[]
): MealItem[] {
  return meal.swapAlternativeIds
    .map((id) => menu.find((m) => m.id === id))
    .filter((m): m is MealItem => Boolean(m))
}

export function selectedPackageOr(
  tenant: Tenant,
  packageId: string | null
): Package | null {
  if (!packageId) return null
  return tenant.packages.find((p) => p.id === packageId) ?? null
}
