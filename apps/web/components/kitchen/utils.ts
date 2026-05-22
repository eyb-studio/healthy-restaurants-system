import { pickMealId } from "@/lib/plan-pick"
import { lookupSchedule } from "@/lib/schedule"
import type {
  Allergen,
  Customer,
  MealItem,
  MealSlot,
  Package,
  ScheduleEntry,
} from "@/lib/tenants/types"

export type PrepCustomer = {
  customer: Customer
  slot: MealSlot
  slotIndex: number
  totalSlots: number
  day: number
  conflictingAllergens: Allergen[]
  swappedFrom?: MealItem
  note?: string
}

export type PrepItem = {
  meal: MealItem
  quantity: number
  customers: PrepCustomer[]
}

export type PrepSummary = {
  totalPortions: number
  uniqueMeals: number
  uniqueCustomers: number
  swaps: number
}

export type LabelDisplayMode = "name" | "id"

export type Label = {
  id: string
  customer: Customer
  meal: MealItem
  slot: MealSlot
  slotIndex: number
  totalSlots: number
  day: number
  /** ISO date (YYYY-MM-DD) for the delivery this label belongs to. */
  deliveryDate: string
  /** Resolved per-label identifier — customer override wins over tenant default. */
  displayMode: LabelDisplayMode
  conflictingAllergens: Allergen[]
  swappedFrom?: MealItem
  note?: string
}

/**
 * Build the kitchen's prep list for a given delivery date. Every active
 * customer's package is sampled at that date — each slot is resolved
 * against the master schedule (allergen-filtered, macro-scored per the
 * customer's profile when applicable).
 */
export function buildPrepList(
  activeCustomers: Customer[],
  packages: Package[],
  menu: MealItem[],
  schedule: ScheduleEntry[],
  isoDate: string
): PrepItem[] {
  const byMealId = new Map<string, PrepItem>()

  activeCustomers.forEach((customer) => {
    const pkg = packages.find((p) => p.id === customer.currentPackageId)
    if (!pkg) return

    // For demo state we treat "today" as day 1 of each customer's plan when
    // computing notes etc. Real product would pin this to the customer's
    // cycle-start date.
    const day = 1

    for (let s = 0; s < pkg.mealSlots.length; s++) {
      const slot = pkg.mealSlots[s]!
      const lookup = lookupSchedule(schedule, isoDate, slot)
      if (lookup.optionIds.length === 0) continue

      const pick = pickMealId(
        lookup.optionIds,
        customer,
        menu,
        day,
        slot,
        { slotsPerDay: pkg.mealSlots.length }
      )
      const pickedId = pick.mealId ?? lookup.optionIds[0]
      if (!pickedId) continue
      const original = menu.find((m) => m.id === pickedId)
      if (!original) continue

      const { meal, swappedFrom } = pick.needsCustomization
        ? resolveForCustomer(original, customer, menu)
        : { meal: original, swappedFrom: undefined as MealItem | undefined }

      let item = byMealId.get(meal.id)
      if (!item) {
        item = { meal, quantity: 0, customers: [] }
        byMealId.set(meal.id, item)
      }
      item.quantity += 1
      item.customers.push({
        customer,
        slot,
        slotIndex: s,
        totalSlots: pkg.mealSlots.length,
        day,
        conflictingAllergens: meal.allergens.filter((a) =>
          customer.allergens.includes(a)
        ),
        swappedFrom,
        note: customer.mealNotes?.[`${day}-${slot}`],
      })
    }
  })

  return Array.from(byMealId.values()).sort(
    (a, b) =>
      b.quantity - a.quantity || a.meal.name.localeCompare(b.meal.name)
  )
}

function resolveForCustomer(
  original: MealItem,
  customer: Customer,
  menu: MealItem[]
): { meal: MealItem; swappedFrom?: MealItem } {
  const hasConflict = original.allergens.some((a) =>
    customer.allergens.includes(a)
  )
  if (!hasConflict) return { meal: original }

  for (const altId of original.swapAlternativeIds) {
    const alt = menu.find((m) => m.id === altId)
    if (!alt) continue
    const altConflict = alt.allergens.some((a) =>
      customer.allergens.includes(a)
    )
    if (!altConflict) return { meal: alt, swappedFrom: original }
  }

  return { meal: original }
}

export function summarize(prepList: PrepItem[]): PrepSummary {
  const customerIds = new Set<string>()
  let swaps = 0
  let totalPortions = 0
  for (const item of prepList) {
    totalPortions += item.quantity
    for (const c of item.customers) {
      customerIds.add(c.customer.id)
      if (c.swappedFrom) swaps += 1
    }
  }
  return {
    totalPortions,
    uniqueMeals: prepList.length,
    uniqueCustomers: customerIds.size,
    swaps,
  }
}

export function buildLabels(
  prepList: PrepItem[],
  config: {
    deliveryDate: string
    defaultDisplay: LabelDisplayMode
  }
): Label[] {
  const labels: Label[] = []
  for (const item of prepList) {
    const sortedCustomers = [...item.customers].sort((a, b) =>
      a.customer.name.localeCompare(b.customer.name)
    )
    sortedCustomers.forEach((pc, i) => {
      labels.push({
        id: `${item.meal.id}-${pc.customer.id}-${pc.slot}-${i}`,
        customer: pc.customer,
        meal: item.meal,
        slot: pc.slot,
        slotIndex: pc.slotIndex,
        totalSlots: pc.totalSlots,
        day: pc.day,
        deliveryDate: config.deliveryDate,
        displayMode: pc.customer.showLabelAs ?? config.defaultDisplay,
        conflictingAllergens: pc.conflictingAllergens,
        swappedFrom: pc.swappedFrom,
        note: pc.note,
      })
    })
  }
  return labels
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function parseIsoDate(value: string | undefined): Date {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number)
    const parsed = new Date(y!, (m ?? 1) - 1, d ?? 1)
    if (!Number.isNaN(parsed.getTime())) return parsed
  }
  return new Date()
}

export function formatLongDate(date: Date, locale: string): string {
  return date.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
}

export function formatTime(date: Date, locale: string): string {
  return date.toLocaleTimeString(locale, {
    hour: "numeric",
    minute: "2-digit",
  })
}
