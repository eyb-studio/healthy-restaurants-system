import { lineCost } from "@/lib/ingredients"
import { pickMealId } from "@/lib/plan-pick"
import { addIsoDays, lookupSchedule, todayIso } from "@/lib/schedule"
import type {
  Customer,
  Ingredient,
  IngredientUnit,
  MealItem,
  Package,
  ScheduleEntry,
  Supplier,
} from "@/lib/tenants/types"

export type IngredientConsumption = {
  ingredientId: string
  qty: number
  cost: number
  portions: number
}

/**
 * Aggregate ingredient consumption across `days` days of the current active
 * customer base, starting from `startIsoDate` (defaults to today). Per
 * customer × day × slot, picks a meal via `pickMealId` (allergen-filtered,
 * macro-aware) from whatever the kitchen scheduled and adds its ingredient
 * lines to the totals.
 */
export function consumeForPeriod(
  activeCustomers: Customer[],
  packages: Package[],
  menu: MealItem[],
  catalog: Ingredient[],
  schedule: ScheduleEntry[],
  days: number,
  startIsoDate: string = todayIso()
): IngredientConsumption[] {
  const byIngredient = new Map<
    string,
    { qty: number; cost: number; portions: number }
  >()

  for (const customer of activeCustomers) {
    const pkg = packages.find((p) => p.id === customer.currentPackageId)
    if (!pkg) continue

    for (let d = 0; d < days; d++) {
      const isoDate = addIsoDays(startIsoDate, d)
      for (const slot of pkg.mealSlots) {
        const lookup = lookupSchedule(schedule, isoDate, slot)
        if (lookup.optionIds.length === 0) continue
        const pick = pickMealId(
          lookup.optionIds,
          customer,
          menu,
          d + 1,
          slot,
          { slotsPerDay: pkg.mealSlots.length }
        )
        const mealId = pick.mealId ?? lookup.optionIds[0]
        if (!mealId) continue
        const meal = menu.find((m) => m.id === mealId)
        if (!meal) continue

        for (const line of meal.ingredients) {
          const bucket = byIngredient.get(line.ingredientId) ?? {
            qty: 0,
            cost: 0,
            portions: 0,
          }
          bucket.qty += line.grams
          bucket.cost += lineCost(line, catalog)
          bucket.portions += 1
          byIngredient.set(line.ingredientId, bucket)
        }
      }
    }
  }

  return Array.from(byIngredient.entries())
    .map(([ingredientId, b]) => ({ ingredientId, ...b }))
    .sort((a, b) => b.cost - a.cost)
}

/** Ingredients where stock data is present AND stockQty < reorderAt. */
export function lowStockIngredients(catalog: Ingredient[]): Ingredient[] {
  return catalog.filter(
    (i) =>
      typeof i.stockQty === "number" &&
      typeof i.reorderAt === "number" &&
      i.stockQty < i.reorderAt
  )
}

export type RestockReason = "low-stock" | "forecast"

export type RestockLine = {
  ingredient: Ingredient
  qty: number
  cost: number
  reason: RestockReason
}

export type SupplierRestock = {
  supplier: Supplier
  lines: RestockLine[]
  total: number
}

export type RestockMode =
  | { kind: "low-stock" }
  | { kind: "forecast"; days: number; consumption: IngredientConsumption[] }

/**
 * Build a per-supplier restock plan, ready to render or paste into WhatsApp.
 *
 *   - "low-stock" mode: for every ingredient below `reorderAt`, order enough
 *     to bring it back up to `parLevel` (or `reorderAt × 2` if no par).
 *   - "forecast" mode: order the consumption projected for the next `days`
 *     days, ignoring stock entirely. Use this for the month-end report.
 *
 * Result is grouped by supplier and sorted with the highest-value supplier
 * first so the owner sees the most important order at the top.
 */
export function buildRestockReport(
  catalog: Ingredient[],
  suppliers: Supplier[],
  mode: RestockMode
): SupplierRestock[] {
  const lines: RestockLine[] = []

  if (mode.kind === "low-stock") {
    for (const ing of lowStockIngredients(catalog)) {
      const par = ing.parLevel ?? (ing.reorderAt ?? 0) * 2
      const need = Math.max(0, par - (ing.stockQty ?? 0))
      if (need <= 0) continue
      lines.push({
        ingredient: ing,
        qty: need,
        cost: lineCost({ ingredientId: ing.id, grams: need }, catalog),
        reason: "low-stock",
      })
    }
  } else {
    for (const c of mode.consumption) {
      const ing = catalog.find((i) => i.id === c.ingredientId)
      if (!ing) continue
      const rounded = roundUpToOrderUnit(c.qty, ing.unit)
      lines.push({
        ingredient: ing,
        qty: rounded,
        cost: lineCost(
          { ingredientId: ing.id, grams: rounded },
          catalog
        ),
        reason: "forecast",
      })
    }
  }

  const bySupplier = new Map<string, RestockLine[]>()
  for (const line of lines) {
    const list = bySupplier.get(line.ingredient.supplierId) ?? []
    list.push(line)
    bySupplier.set(line.ingredient.supplierId, list)
  }

  const result: SupplierRestock[] = []
  for (const [supplierId, supplierLines] of bySupplier) {
    const supplier = suppliers.find((s) => s.id === supplierId)
    if (!supplier) continue
    const total = supplierLines.reduce((sum, l) => sum + l.cost, 0)
    result.push({
      supplier,
      lines: supplierLines.sort((a, b) => b.cost - a.cost),
      total,
    })
  }
  return result.sort((a, b) => b.total - a.total)
}

/**
 * Round a forecast quantity up to a tidy ordering unit so the report looks
 * like a real PO. Mass / volume → nearest kg/L (1000 base units), pieces →
 * nearest 10.
 */
function roundUpToOrderUnit(qty: number, unit: IngredientUnit): number {
  if (unit === "piece") return Math.ceil(qty / 10) * 10
  return Math.ceil(qty / 1000) * 1000
}

/**
 * Format a quantity for human display, given the ingredient's unit.
 * Returns e.g. "5.2 kg", "200 ml", "12 pieces".
 */
export function formatQty(qty: number, unit: IngredientUnit): string {
  switch (unit) {
    case "kg":
      return `${(qty / 1000).toFixed(qty < 1000 ? 2 : 1)} kg`
    case "g":
      return `${Math.round(qty).toLocaleString()} g`
    case "l":
      return `${(qty / 1000).toFixed(qty < 1000 ? 2 : 1)} L`
    case "ml":
      return `${Math.round(qty).toLocaleString()} ml`
    case "piece":
      return `${Math.round(qty)} ${qty === 1 ? "piece" : "pieces"}`
  }
}
