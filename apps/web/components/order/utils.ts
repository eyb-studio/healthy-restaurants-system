import type {
  MealItem,
  MealSlot,
  Package,
  Tenant,
} from "@/lib/tenants/types"

export type SubscriptionType = "one-time" | "recurring"
export type FulfillmentType = "delivery" | "pickup"

export type MealEntry = {
  index: number
  day: number
  slot: MealSlot
  meal: MealItem
  swapped: boolean
  flags: CustomizeFlags
}

export type CustomizeFlags = {
  noNuts: boolean
  noDairy: boolean
  lessSpice: boolean
}

export const SLOT_LABEL: Record<MealSlot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
}

export const SLOT_ORDER: MealSlot[] = ["breakfast", "lunch", "dinner", "snack"]

export type OrderOverride = {
  swappedMealId?: string
  flags?: CustomizeFlags
}

export function resolveMeals(
  pkg: Package,
  menu: MealItem[],
  overrides: Record<number, OrderOverride>
): MealEntry[] {
  return pkg.planMenu.map((entry, index) => {
    const override = overrides[index]
    const mealId = override?.swappedMealId ?? entry.mealId
    const meal =
      menu.find((m) => m.id === mealId) ??
      menu.find((m) => m.id === entry.mealId)
    if (!meal) {
      throw new Error(`Meal not found: ${mealId}`)
    }
    return {
      index,
      day: entry.day,
      slot: entry.slot,
      meal,
      swapped: Boolean(override?.swappedMealId),
      flags: override?.flags ?? {
        noNuts: false,
        noDairy: false,
        lessSpice: false,
      },
    }
  })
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
      acc.kcal += entry.meal.kcal
      acc.protein += entry.meal.protein
      acc.carbs += entry.meal.carbs
      acc.fat += entry.meal.fat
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
