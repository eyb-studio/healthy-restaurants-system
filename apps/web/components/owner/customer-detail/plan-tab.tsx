"use client"

import Image from "next/image"
import { Calendar, MapPin } from "lucide-react"

import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import {
  groupByDay,
  resolveMeals,
} from "@/components/order/utils"
import { formatPrice } from "@/lib/format"
import { mealCost } from "@/lib/ingredients"
import { addIsoDays, todayIso } from "@/lib/schedule"
import { getSlotLabelForPackage } from "@/lib/slots"
import { getPolicy } from "@/lib/tenants/policy"
import type { Customer, Package, Tenant } from "@/lib/tenants/types"

export function PlanTab({
  tenant,
  customer,
  pkg,
}: {
  tenant: Tenant
  customer: Customer
  pkg: Package
}) {
  const startIsoDate = addIsoDays(todayIso(), 1)
  const allDays = groupByDay(
    resolveMeals(
      pkg,
      tenant.menu,
      tenant.schedule,
      startIsoDate,
      {},
      {
        id: customer.id,
        allergens: customer.allergens,
        macroProfile: customer.macroProfile ?? null,
      },
      tenant.ingredients
    )
  )
  const thisWeek = allDays.slice(0, 7)
  const nextDeliveryDay = thisWeek[0]
  const nextDate = new Date()
  nextDate.setDate(nextDate.getDate() + 1)

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <PackageSummary tenant={tenant} pkg={pkg} customer={customer} />
        <NextDelivery
          tenant={tenant}
          pkg={pkg}
          date={nextDate}
          dayEntries={nextDeliveryDay}
          address={customer.address}
        />
      </div>

      <ThisWeek tenant={tenant} pkg={pkg} thisWeek={thisWeek} />
    </div>
  )
}

function PackageSummary({
  tenant,
  pkg,
  customer,
}: {
  tenant: Tenant
  pkg: Package
  customer: Customer
}) {
  return (
    <section
      className={cn(
        cardVariants({ variant: "default" }),
        "flex min-w-0 flex-col gap-4 p-5"
      )}
    >
      <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
        Current package
      </p>
      <div className="flex flex-col gap-1">
        <p className="text-xl font-medium tracking-tight">{pkg.name}</p>
        <p className="text-muted-foreground text-sm">
          {pkg.durationDays} days · {pkg.mealsPerDay} meals + snack ·{" "}
          {pkg.totalMeals} total meals
        </p>
      </div>
      <div className="border-border/60 grid grid-cols-2 gap-3 border-t pt-3 text-sm">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-muted-foreground text-[10px] tracking-wider uppercase">
            Price per cycle
          </span>
          <span className="text-foreground font-medium tabular-nums">
            {formatPrice(pkg.priceSubscription, tenant)}
          </span>
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-muted-foreground text-[10px] tracking-wider uppercase">
            Subscription type
          </span>
          <span className="text-foreground font-medium capitalize">
            {customer.subscriptionType === "recurring" ? "Recurring" : "One-time"}
          </span>
        </div>
        <PauseHistory tenant={tenant} customer={customer} />
      </div>
    </section>
  )
}

function PauseHistory({
  tenant,
  customer,
}: {
  tenant: Tenant
  customer: Customer
}) {
  const { pauseCapDays } = getPolicy(tenant)
  const used = customer.pausedDaysUsed
  const remaining = Math.max(0, pauseCapDays - used)
  const capped = remaining <= 0
  return (
    <div className="col-span-2 flex min-w-0 flex-col gap-0.5">
      <span className="text-muted-foreground text-[10px] tracking-wider uppercase">
        Pause history
      </span>
      <span
        className={cn(
          "font-medium tabular-nums",
          capped ? "text-destructive" : "text-foreground"
        )}
      >
        {used} / {pauseCapDays} days used
        {capped ? (
          <span className="text-destructive ms-2 text-xs font-normal">
            · cap reached
          </span>
        ) : (
          <span className="text-muted-foreground ms-2 text-xs font-normal">
            · {remaining} remaining
          </span>
        )}
      </span>
    </div>
  )
}

function NextDelivery({
  tenant,
  pkg,
  date,
  dayEntries,
  address,
}: {
  tenant: Tenant
  pkg: Package
  date: Date
  dayEntries: ReturnType<typeof groupByDay>[number] | undefined
  address: string
}) {
  const fullDate = date.toLocaleDateString(tenant.locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  })

  return (
    <section
      className={cn(
        cardVariants({ variant: "default" }),
        "flex min-w-0 flex-col gap-4 p-5"
      )}
    >
      <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
        Next delivery
      </p>
      <div className="flex flex-col gap-1">
        <p className="text-xl font-medium tracking-tight">{fullDate}</p>
        <p className="text-muted-foreground inline-flex items-center gap-1.5 text-sm">
          <Calendar className="size-3.5" />
          7–9pm window
        </p>
        <p className="text-muted-foreground inline-flex items-center gap-1.5 text-sm">
          <MapPin className="size-3.5" />
          <span className="truncate">{address}</span>
        </p>
      </div>
      {dayEntries && dayEntries.length > 0 ? (
        <ul className="border-border/60 flex flex-col gap-2 border-t pt-3">
          {dayEntries.map((entry) => (
            <li key={entry.index} className="flex items-center gap-2.5">
              <span className="bg-muted relative size-9 shrink-0 overflow-hidden rounded-md">
                <Image
                  src={entry.meal.imageUrl}
                  alt=""
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-muted-foreground text-[9px] tracking-wider uppercase">
                  {getSlotLabelForPackage(pkg, entry.slot)}
                  {entry.portion &&
                  entry.portion.assignment.tier !== "standard" ? (
                    <span className="text-foreground/80 ms-1.5">
                      · {entry.portion.assignment.tier}
                    </span>
                  ) : null}
                  {entry.portion &&
                  entry.portion.assignment.proteinBoost !== "none" ? (
                    <span className="text-foreground/80 ms-1">
                      +{entry.portion.proteinBoostGrams}gP
                    </span>
                  ) : null}
                  {entry.portion &&
                  entry.portion.assignment.carbBoost !== "none" ? (
                    <span className="text-foreground/80 ms-1">
                      +{entry.portion.carbBoostGrams}gC
                    </span>
                  ) : null}
                </p>
                <p className="line-clamp-1 text-xs font-medium tracking-tight">
                  {entry.meal.name}
                </p>
              </div>
              <span className="text-muted-foreground shrink-0 text-[10px] tabular-nums">
                {entry.portion?.macros.kcal ?? entry.meal.kcal} kcal
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

function ThisWeek({
  tenant,
  pkg,
  thisWeek,
}: {
  tenant: Tenant
  pkg: Package
  thisWeek: ReturnType<typeof groupByDay>
}) {
  return (
    <section
      className={cn(
        cardVariants({ variant: "default" }),
        "flex min-w-0 flex-col gap-4 p-5"
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
          This week's meals
        </p>
        <p className="text-muted-foreground text-xs">View only</p>
      </div>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {thisWeek.map((dayEntries) => {
          const first = dayEntries[0]!
          const date = new Date()
          date.setDate(date.getDate() + first.day)
          return (
            <li
              key={first.day}
              className="border-border/70 bg-card flex flex-col gap-2 rounded-xl border p-3"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs font-semibold tracking-[0.18em] uppercase">
                  {date.toLocaleDateString(tenant.locale, {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}
                </p>
                <p className="text-muted-foreground text-[10px]">
                  Day {first.day}
                </p>
              </div>
              <ul className="flex flex-col gap-2">
                {dayEntries.map((entry) => (
                  <li
                    key={entry.index}
                    className="flex items-center gap-2.5"
                  >
                    <span className="bg-muted relative size-9 shrink-0 overflow-hidden rounded-md">
                      <Image
                        src={entry.meal.imageUrl}
                        alt=""
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-muted-foreground text-[9px] tracking-wider uppercase">
                        {getSlotLabelForPackage(pkg, entry.slot)}
                        {entry.portion &&
                        entry.portion.assignment.tier !== "standard" ? (
                          <span className="text-foreground/80 ms-1.5">
                            · {entry.portion.assignment.tier}
                          </span>
                        ) : null}
                        {entry.portion &&
                        entry.portion.assignment.proteinBoost !== "none" ? (
                          <span className="text-foreground/80 ms-1">
                            +{entry.portion.proteinBoostGrams}gP
                          </span>
                        ) : null}
                        {entry.portion &&
                        entry.portion.assignment.carbBoost !== "none" ? (
                          <span className="text-foreground/80 ms-1">
                            +{entry.portion.carbBoostGrams}gC
                          </span>
                        ) : null}
                      </p>
                      <p className="line-clamp-1 text-xs font-medium tracking-tight">
                        {entry.meal.name}
                      </p>
                    </div>
                    <div className="text-muted-foreground flex shrink-0 flex-col items-end text-[10px] tabular-nums leading-tight">
                      <span>{entry.portion?.macros.kcal ?? entry.meal.kcal} kcal</span>
                      <span>
                        {formatPrice(
                          mealCost(entry.meal, tenant.ingredients),
                          tenant
                        )}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
