import {
  groupByDay as groupByDayBase,
  resolveMeals as resolveMealsBase,
} from "@/components/order/utils"
import type { MealEntry } from "@/components/order/utils"
import type {
  Customer,
  Ingredient,
  MealItem,
  Package,
  ScheduleEntry,
} from "@/lib/tenants/types"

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
  schedule: ScheduleEntry[],
  startIsoDate: string,
  day: number,
  ingredients: Ingredient[] = []
): MealEntry[] {
  return resolveMealsBase(
    pkg,
    menu,
    schedule,
    startIsoDate,
    {},
    undefined,
    ingredients
  ).filter((entry) => entry.day === day)
}

export function resolveDayRange(
  pkg: Package,
  menu: MealItem[],
  schedule: ScheduleEntry[],
  startIsoDate: string,
  startDay: number,
  count: number,
  ingredients: Ingredient[] = []
): MealEntry[][] {
  const grouped = groupByDayBase(
    resolveMealsBase(
      pkg,
      menu,
      schedule,
      startIsoDate,
      {},
      undefined,
      ingredients
    )
  )
  return grouped.slice(startDay - 1, startDay - 1 + count)
}

export type RefundBreakdown = {
  daysElapsed: number
  packageDays: number
  daysRemaining: number
  paidAmount: number
  refundableRemainder: number
  feePercent: number
  deduction: number
  refund: number
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function computeRefund(
  customer: Customer,
  pkg: Package,
  feePercent: number,
  now: Date = new Date()
): RefundBreakdown {
  const joined = new Date(customer.joinedAt)
  // For recurring subscribers, joinedAt is service-start; assume their
  // current cycle restarts every `pkg.durationDays`. Days elapsed in the
  // current cycle = (now - joinedAt) mod packageDays.
  const totalDays = Math.max(
    0,
    Math.floor((now.getTime() - joined.getTime()) / MS_PER_DAY)
  )
  const packageDays = Math.max(1, pkg.durationDays)
  const rawElapsed = totalDays % packageDays
  const daysElapsed = Math.min(packageDays, Math.max(0, rawElapsed))
  const daysRemaining = packageDays - daysElapsed

  const paidAmount = pkg.priceSubscription
  const refundableRemainder = (paidAmount / packageDays) * daysRemaining
  const refund = refundableRemainder * (1 - feePercent / 100)
  const deduction = refundableRemainder - refund

  return {
    daysElapsed,
    packageDays,
    daysRemaining,
    paidAmount,
    refundableRemainder,
    feePercent,
    deduction,
    refund,
  }
}
