import {
  groupByDay as groupByDayBase,
  resolveMeals as resolveMealsBase,
} from "@/components/order/utils"
import type { MealEntry } from "@/components/order/utils"
import type { MealItem, Package } from "@/lib/tenants/types"

export type SubscriptionStatus = "active" | "paused" | "cancelled"

export function addDays(date: Date, n: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

export function formatLongDate(date: Date, locale: string): string {
  return date.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
}

export function formatShortDate(date: Date, locale: string): string {
  return date.toLocaleDateString(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
  })
}

export function nextDeliveryOffset(skipped: boolean): number {
  return skipped ? 8 : 1
}

export function resolveDay(
  pkg: Package,
  menu: MealItem[],
  day: number
): MealEntry[] {
  return resolveMealsBase(pkg, menu, {}).filter((entry) => entry.day === day)
}

export function resolveDayRange(
  pkg: Package,
  menu: MealItem[],
  startDay: number,
  count: number
): MealEntry[][] {
  const grouped = groupByDayBase(resolveMealsBase(pkg, menu, {}))
  return grouped.slice(startDay - 1, startDay - 1 + count)
}
