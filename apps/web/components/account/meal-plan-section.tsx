"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  CalendarOff,
  ChevronRight,
  Lock,
  MessageSquareText,
  PencilLine,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import {
  groupByDay,
  resolveMeals,
} from "@/components/order/utils"
import type { OrderOverride } from "@/components/order/utils"
import type { CustomerMacroPlan } from "@/lib/macros"
import { todayIso } from "@/lib/schedule"
import { getSlotLabelForPackage } from "@/lib/slots"
import { getPolicy } from "@/lib/tenants/policy"
import type { Allergen, Customer, Package, Tenant } from "@/lib/tenants/types"

import { DayDetailDialog } from "./day-detail-dialog"
import { addDays, formatShortDate } from "./utils"
import type { SubscriptionStatus } from "./utils"

const WEEKS_SHOWN = 3
const DAYS_SHOWN = WEEKS_SHOWN * 7

export function MealPlanSection({
  tenant,
  pkg,
  customer,
  status,
  skipped,
  allergens,
  macroProfile,
}: {
  tenant: Tenant
  pkg: Package
  customer: Customer
  status: SubscriptionStatus
  skipped: boolean
  allergens: Allergen[]
  macroProfile: CustomerMacroPlan | null
}) {
  const { swapLockHours } = getPolicy(tenant)
  const startDay = skipped ? 8 : 1

  const [mealOverrides, setMealOverrides] = React.useState<
    Record<number, string>
  >({})
  const [mealNotes, setMealNotes] = React.useState<Record<number, string>>({})
  const [activeWeek, setActiveWeek] = React.useState(1)
  const [activeDayNumber, setActiveDayNumber] = React.useState<number | null>(
    null
  )

  const overrideRecord = React.useMemo<Record<number, OrderOverride>>(() => {
    const obj: Record<number, OrderOverride> = {}
    for (const [index, mealId] of Object.entries(mealOverrides)) {
      obj[Number(index)] = { swappedMealId: mealId }
    }
    for (const [index, note] of Object.entries(mealNotes)) {
      const i = Number(index)
      obj[i] = { ...obj[i], note }
    }
    return obj
  }, [mealOverrides, mealNotes])

  const startIsoDate = React.useMemo(() => todayIso(), [])
  const visibleDays = React.useMemo(() => {
    const all = groupByDay(
      resolveMeals(
        pkg,
        tenant.menu,
        tenant.schedule,
        startIsoDate,
        overrideRecord,
        {
          id: customer.id,
          allergens,
          macroProfile,
        },
        tenant.ingredients
      )
    )
    return all.slice(startDay - 1, startDay - 1 + DAYS_SHOWN)
  }, [
    pkg,
    tenant.menu,
    tenant.schedule,
    tenant.ingredients,
    startIsoDate,
    overrideRecord,
    startDay,
    customer.id,
    allergens,
    macroProfile,
  ])

  const weekDays = visibleDays.slice(
    (activeWeek - 1) * 7,
    activeWeek * 7
  )
  const totalWeeks = Math.min(
    WEEKS_SHOWN,
    Math.max(1, Math.ceil(visibleDays.length / 7))
  )

  if (status === "cancelled") {
    return (
      <section
        className={cn(
          cardVariants({ variant: "elevated" }),
          "flex min-w-0 flex-col items-start gap-3 p-6"
        )}
      >
        <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
          Meal plan
        </p>
        <p className="text-lg font-medium tracking-tight">
          Plan ended. Start a fresh one any time.
        </p>
        <p className="text-muted-foreground max-w-prose text-sm">
          Your taste profile and allergens carry over.
        </p>
        <Button asChild size="sm" className="mt-1">
          <Link href={`/${tenant.id}/order`}>Browse plans →</Link>
        </Button>
      </section>
    )
  }

  const dimmed = status === "paused"

  // Active day lookup for the dialog
  const activeEntries =
    activeDayNumber !== null
      ? (visibleDays.find((d) => d[0]?.day === activeDayNumber) ?? [])
      : []
  const activeFirst = activeEntries[0]
  const activeOffset = activeFirst ? activeFirst.day : 0
  const activeDate = activeFirst ? addDays(new Date(), activeOffset) : null
  const activeLocked = activeFirst
    ? activeOffset * 24 < swapLockHours
    : false

  const handleSwap = (index: number, mealId: string) => {
    setMealOverrides((prev) => ({ ...prev, [index]: mealId }))
  }
  const handleResetMeal = (index: number) => {
    setMealOverrides((prev) => {
      const next = { ...prev }
      delete next[index]
      return next
    })
  }
  const handleSaveNote = (index: number, note: string) => {
    const trimmed = note.trim()
    setMealNotes((prev) => {
      const next = { ...prev }
      if (trimmed) {
        next[index] = trimmed
      } else {
        delete next[index]
      }
      return next
    })
  }

  return (
    <section
      className={cn(
        cardVariants({ variant: "elevated" }),
        "flex min-w-0 flex-col gap-5 p-5 md:p-6"
      )}
    >
      <header className="flex flex-col gap-1">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
          Upcoming meals
        </p>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-xl font-medium tracking-tight">
            {skipped ? "Your plan resumes here" : "Tap a day to view or edit"}
          </h2>
          <span className="text-muted-foreground text-xs">
            Meals lock {swapLockHours} hours before delivery.
          </span>
        </div>
      </header>

      {dimmed ? (
        <div className="border-border/60 bg-muted/30 -mx-1 rounded-lg border border-dashed p-3 text-center">
          <p className="text-muted-foreground inline-flex items-center justify-center gap-2 text-xs">
            <CalendarOff className="size-3.5" />
            Paused — resume any time to receive these meals.
          </p>
        </div>
      ) : null}

      {totalWeeks > 1 ? (
        <div className="border-border/70 flex items-center gap-1 border-b">
          {Array.from({ length: totalWeeks }, (_, i) => i + 1).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setActiveWeek(w)}
              aria-current={w === activeWeek ? "page" : undefined}
              className={cn(
                "relative px-3 pb-2 text-sm transition-colors",
                w === activeWeek
                  ? "text-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Week {w}
              {w === activeWeek ? (
                <span
                  aria-hidden
                  className="bg-foreground absolute right-0 -bottom-px left-0 h-px"
                />
              ) : null}
            </button>
          ))}
        </div>
      ) : null}

      <ol
        className={cn(
          "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
          dimmed && "opacity-60"
        )}
      >
        {weekDays.map((dayEntries) => {
          const first = dayEntries[0]!
          const planDay = first.day
          const date = addDays(new Date(), planDay)
          const locked = planDay * 24 < swapLockHours

          return (
            <li key={planDay}>
              <button
                type="button"
                onClick={() => setActiveDayNumber(planDay)}
                disabled={dimmed}
                className={cn(
                  "border-border/70 bg-card group flex w-full flex-col gap-2 rounded-xl border p-3 text-left transition-all",
                  !dimmed &&
                    "hover:border-foreground/30 hover:-translate-y-0.5 hover:shadow-[0_2px_3px_rgb(0_0_0/0.06),0_5px_12px_-3px_rgb(0_0_0/0.09)]"
                )}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase">
                    {formatShortDate(date, tenant.locale)}
                  </p>
                  <p className="text-muted-foreground text-[10px]">
                    Day {planDay}
                  </p>
                </div>
                <ul className="flex flex-col gap-2">
                  {dayEntries.map((entry) => (
                    <li
                      key={entry.index}
                      className="flex items-center gap-2.5"
                    >
                      <span className="bg-muted relative size-10 shrink-0 overflow-hidden rounded-md">
                        <Image
                          src={entry.meal.imageUrl}
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-muted-foreground text-[9px] tracking-wider uppercase">
                          {getSlotLabelForPackage(pkg, entry.slot)}
                          {entry.portion &&
                          entry.portion.assignment.tier !== "standard" ? (
                            <span className="text-foreground/90 ms-1.5">
                              · {entry.portion.assignment.tier}
                            </span>
                          ) : null}
                          {entry.portion &&
                          entry.portion.assignment.proteinBoost !== "none" ? (
                            <span className="text-foreground/90 ms-1">
                              +{entry.portion.proteinBoostGrams}gP
                            </span>
                          ) : null}
                          {entry.portion &&
                          entry.portion.assignment.carbBoost !== "none" ? (
                            <span className="text-foreground/90 ms-1">
                              +{entry.portion.carbBoostGrams}gC
                            </span>
                          ) : null}
                        </p>
                        <p className="line-clamp-1 text-xs font-medium tracking-tight">
                          {entry.meal.name}
                        </p>
                      </div>
                      {entry.note ? (
                        <MessageSquareText
                          className="text-muted-foreground/70 size-3 shrink-0"
                          aria-label="Note attached"
                        />
                      ) : null}
                      <span className="text-muted-foreground shrink-0 text-[10px] tabular-nums">
                        {entry.portion?.macros.kcal ?? entry.meal.kcal}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="border-border/60 flex items-center justify-between gap-2 border-t pt-1.5">
                  <DayStatus locked={locked} />
                  <ChevronRight className="text-muted-foreground/60 size-3 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            </li>
          )
        })}
      </ol>

      <DayDetailDialog
        open={activeDayNumber !== null}
        onOpenChange={(o) => {
          if (!o) setActiveDayNumber(null)
        }}
        tenant={tenant}
        date={activeDate}
        dayEntries={activeEntries}
        mealSlots={pkg.mealSlots}
        allergens={allergens}
        locked={activeLocked}
        mealOverrides={mealOverrides}
        onSwapMeal={handleSwap}
        onResetMeal={handleResetMeal}
        onSaveNote={handleSaveNote}
        swapLockHours={swapLockHours}
      />
    </section>
  )
}

function DayStatus({ locked }: { locked: boolean }) {
  if (locked) {
    return (
      <span className="text-muted-foreground inline-flex items-center gap-1 text-[10px]">
        <Lock className="size-3" />
        Locked
      </span>
    )
  }
  return (
    <span className="text-foreground/70 inline-flex items-center gap-1 text-[10px]">
      <PencilLine className="size-3" />
      Editable
    </span>
  )
}
