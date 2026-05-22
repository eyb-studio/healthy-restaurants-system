import type { Allergen } from "@/lib/tenants/types"

export const ALL_ALLERGENS: Allergen[] = [
  "gluten",
  "dairy",
  "nuts",
  "eggs",
  "soy",
  "shellfish",
  "fish",
  "sesame",
]

export const ALLERGEN_LABEL: Record<Allergen, string> = {
  gluten: "Gluten",
  dairy: "Dairy",
  nuts: "Nuts",
  eggs: "Eggs",
  soy: "Soy",
  shellfish: "Shellfish",
  fish: "Fish",
  sesame: "Sesame",
}

export function findConflicts(
  mealAllergens: Allergen[],
  selected: Allergen[]
): Allergen[] {
  if (selected.length === 0) return []
  return mealAllergens.filter((a) => selected.includes(a))
}
