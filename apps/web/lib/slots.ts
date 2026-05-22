import type { MealSlot, Package } from "@/lib/tenants/types"

const FIXED_BY_TOTAL: Record<number, string[]> = {
  1: ["Lunch"],
  2: ["Breakfast", "Dinner"],
  3: ["Breakfast", "Lunch", "Dinner"],
  4: ["Breakfast", "Lunch", "Dinner", "Snack"],
  5: ["Breakfast", "Lunch", "Extra", "Dinner", "Snack"],
}

const FIRST_FIVE = [
  "Breakfast",
  "Lunch",
  "Extra",
  "Dinner",
  "Snack",
] as const

export function getSlotLabel(slotIndex: number, totalSlots: number): string {
  const fixed = FIXED_BY_TOTAL[totalSlots]
  if (fixed && slotIndex >= 0 && slotIndex < fixed.length) {
    return fixed[slotIndex]!
  }
  if (slotIndex >= 0 && slotIndex < FIRST_FIVE.length) {
    return FIRST_FIVE[slotIndex]!
  }
  return `Meal ${slotIndex + 1}`
}

export function getSlotLabelForPackage(pkg: Package, slot: MealSlot): string {
  const index = pkg.mealSlots.indexOf(slot)
  return getSlotLabel(index, pkg.mealSlots.length)
}
