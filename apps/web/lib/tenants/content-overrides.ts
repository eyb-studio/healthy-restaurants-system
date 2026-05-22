import type {
  Ingredient,
  MealItem,
  Package,
  ScheduleEntry,
  Supplier,
  Tenant,
} from "./types"

export type TenantContentOverrides = {
  menu?: MealItem[]
  packages?: Package[]
  suppliers?: Supplier[]
  ingredients?: Ingredient[]
  schedule?: ScheduleEntry[]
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
    suppliers: overrides.suppliers ?? base.suppliers,
    ingredients: overrides.ingredients ?? base.ingredients,
    schedule: overrides.schedule ?? base.schedule,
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

export function newSupplierId(name: string): string {
  return `sup-${slugify(name)}-${Date.now().toString(36).slice(-4)}`
}

export function newIngredientId(name: string): string {
  return `ing-${slugify(name)}-${Date.now().toString(36).slice(-4)}`
}

