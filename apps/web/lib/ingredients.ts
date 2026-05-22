import type { Ingredient, MealIngredientLine, MealItem } from "@/lib/tenants/types"

/**
 * Render a meal's ingredient lines as a compact display string.
 * Falls back to the raw id if a line references an ingredient that
 * is no longer in the tenant catalog.
 */
export function formatMealIngredients(
  meal: MealItem,
  catalog: Ingredient[]
): string {
  const parts = meal.ingredients
    .map((line) => {
      const ing = catalog.find((i) => i.id === line.ingredientId)
      return ing ? ing.name : line.ingredientId
    })
    .filter(Boolean)
  if (meal.ingredientNotes) parts.push(meal.ingredientNotes)
  return parts.join(" · ")
}

/**
 * Resolve an ingredient line to its catalog entry. Returns `undefined`
 * if the referenced ingredient no longer exists in the catalog.
 */
export function resolveIngredient(
  line: MealItem["ingredients"][number],
  catalog: Ingredient[]
): Ingredient | undefined {
  return catalog.find((i) => i.id === line.ingredientId)
}

/**
 * Cost (in tenant currency) of one ingredient line. `line.grams` is
 * interpreted by unit:
 *   - "g" / "kg" → grams of mass
 *   - "ml" / "l" → millilitres (1ml ≈ 1g for demo costing)
 *   - "piece"     → count of pieces (price is per piece)
 */
export function lineCost(
  line: MealIngredientLine,
  catalog: Ingredient[]
): number {
  const ing = catalog.find((i) => i.id === line.ingredientId)
  if (!ing) return 0
  const qty = line.grams
  if (qty <= 0) return 0
  switch (ing.unit) {
    case "g":
      return qty * ing.pricePerUnit
    case "kg":
      return (qty / 1000) * ing.pricePerUnit
    case "ml":
      return qty * ing.pricePerUnit
    case "l":
      return (qty / 1000) * ing.pricePerUnit
    case "piece":
      return qty * ing.pricePerUnit
  }
}

/** Total COGS for a meal, summing every catalogued ingredient line.
 *  Free-text `ingredientNotes` is unpriced by design. */
export function mealCost(meal: MealItem, catalog: Ingredient[]): number {
  return meal.ingredients.reduce(
    (sum, line) => sum + lineCost(line, catalog),
    0
  )
}
