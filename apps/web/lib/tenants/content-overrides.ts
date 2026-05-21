import type { MealItem, MealSlot, Package, Tenant } from "./types"

export type TenantContentOverrides = {
  menu?: MealItem[]
  packages?: Package[]
}

function storageKey(slug: string): string {
  return `tenant-content:${slug}:v1`
}

export function loadContentOverrides(slug: string): TenantContentOverrides {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(storageKey(slug))
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return typeof parsed === "object" && parsed !== null ? parsed : {}
  } catch {
    return {}
  }
}

export function saveContentOverrides(
  slug: string,
  value: TenantContentOverrides
): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(storageKey(slug), JSON.stringify(value))
  } catch {
    // ignore quota / private-mode errors
  }
}

export function clearContentOverrides(slug: string): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(storageKey(slug))
  } catch {
    // ignore
  }
}

export function applyContentOverrides(
  base: Tenant,
  overrides: TenantContentOverrides
): Tenant {
  return {
    ...base,
    menu: overrides.menu ?? base.menu,
    packages: overrides.packages ?? base.packages,
  }
}

export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item"
  )
}

export function newMealId(name: string): string {
  return `${slugify(name)}-${Date.now().toString(36).slice(-4)}`
}

export function newPackageId(name: string): string {
  return `pkg-${slugify(name)}-${Date.now().toString(36).slice(-4)}`
}

export function buildPlanMenuFor(
  menu: MealItem[],
  durationDays: number,
  mealsPerDay: number,
  includesSnack: boolean
): { day: number; slot: MealSlot; mealId: string }[] {
  if (menu.length === 0) return []
  const entries: { day: number; slot: MealSlot; mealId: string }[] = []
  for (let day = 1; day <= durationDays; day++) {
    const slots: MealSlot[] = []
    if (mealsPerDay >= 3) slots.push("breakfast")
    slots.push("lunch")
    if (mealsPerDay >= 2) slots.push("dinner")
    if (includesSnack) slots.push("snack")
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i]!
      const meal = menu[(day - 1 + i) % menu.length]!
      entries.push({ day, slot, mealId: meal.id })
    }
  }
  return entries
}
