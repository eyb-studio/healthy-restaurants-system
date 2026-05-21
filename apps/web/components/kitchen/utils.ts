import type {
  Allergen,
  Customer,
  MealItem,
  MealSlot,
  Package,
} from "@/lib/tenants/types"

export type PrepCustomer = {
  customer: Customer
  slot: MealSlot
  day: number
  conflictingAllergens: Allergen[]
  swappedFrom?: MealItem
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

export type Label = {
  id: string
  customer: Customer
  meal: MealItem
  slot: MealSlot
  day: number
  conflictingAllergens: Allergen[]
  swappedFrom?: MealItem
}

export function buildPrepList(
  activeCustomers: Customer[],
  packages: Package[],
  menu: MealItem[]
): PrepItem[] {
  const byMealId = new Map<string, PrepItem>()

  activeCustomers.forEach((customer, idx) => {
    const pkg = packages.find((p) => p.id === customer.currentPackageId)
    if (!pkg) return

    const day = idx + 1
    const todays = pkg.planMenu.filter((e) => e.day === day)

    for (const entry of todays) {
      const original = menu.find((m) => m.id === entry.mealId)
      if (!original) continue

      const { meal, swappedFrom } = resolveForCustomer(original, customer, menu)

      let item = byMealId.get(meal.id)
      if (!item) {
        item = { meal, quantity: 0, customers: [] }
        byMealId.set(meal.id, item)
      }
      item.quantity += 1
      item.customers.push({
        customer,
        slot: entry.slot,
        day,
        conflictingAllergens: meal.allergens.filter((a) =>
          customer.allergens.includes(a)
        ),
        swappedFrom,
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

export function buildLabels(prepList: PrepItem[]): Label[] {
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
        day: pc.day,
        conflictingAllergens: pc.conflictingAllergens,
        swappedFrom: pc.swappedFrom,
      })
    })
  }
  return labels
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
