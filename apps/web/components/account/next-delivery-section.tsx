"use client"

import * as React from "react"
import Image from "next/image"
import { Clock, Pause, Truck, XCircle } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { todayIso } from "@/lib/schedule"
import type { Package, Tenant } from "@/lib/tenants/types"

import {
  addDays,
  formatLongDate,
  nextDeliveryOffset,
  resolveDay,
} from "./utils"
import type { SubscriptionStatus } from "./utils"

export function NextDeliverySection({
  tenant,
  pkg,
  status,
  skipped,
}: {
  tenant: Tenant
  pkg: Package
  status: SubscriptionStatus
  skipped: boolean
}) {
  const offset = nextDeliveryOffset(skipped)
  const date = React.useMemo(() => addDays(new Date(), offset), [offset])
  const planDay = skipped ? 8 : 1
  // Portal start = today; planDay 1 → today's delivery, planDay 8 → +7 etc.
  const startIso = React.useMemo(() => todayIso(), [])
  const meals = React.useMemo(
    () => resolveDay(pkg, tenant.menu, tenant.schedule, startIso, planDay),
    [pkg, tenant.menu, tenant.schedule, startIso, planDay]
  )

  if (status === "cancelled") {
    return (
      <div
        className={cn(
          cardVariants({ variant: "elevated" }),
          "flex min-w-0 flex-col gap-3 p-5"
        )}
      >
        <Label icon={XCircle}>Plan ended</Label>
        <p className="text-base font-medium tracking-tight">
          Your subscription has wound down.
        </p>
        <p className="text-muted-foreground text-sm">
          Thanks for cooking with {tenant.brand.name}. Whenever you&apos;re
          ready, we&apos;re here.
        </p>
      </div>
    )
  }

  if (status === "paused") {
    return (
      <div
        className={cn(
          cardVariants({ variant: "elevated" }),
          "flex min-w-0 flex-col gap-3 p-5"
        )}
      >
        <Label icon={Pause}>Deliveries paused</Label>
        <p className="text-base font-medium tracking-tight">
          You&apos;re paused. Nothing arrives until you resume.
        </p>
        <p className="text-muted-foreground text-sm">
          Your plan picks up exactly where it left off.
        </p>
      </div>
    )
  }

  const totalKcal = meals.reduce((acc, m) => acc + m.meal.kcal, 0)

  return (
    <div
      className={cn(
        cardVariants({ variant: "elevated" }),
        "flex min-w-0 flex-col gap-4 p-5"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <Label icon={Truck}>
          {skipped ? "After your skip" : "Next delivery"}
        </Label>
        <span className="text-muted-foreground inline-flex shrink-0 items-center gap-1 text-xs">
          <Clock className="size-3" />
          7–9pm
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-xl font-medium tracking-tight">
          {formatLongDate(date, tenant.locale)}
        </p>
        <p className="text-muted-foreground text-sm">
          {meals.length} meal{meals.length === 1 ? "" : "s"} · {totalKcal} kcal
          total
        </p>
      </div>

      <ul className="flex gap-2 overflow-x-auto pb-1">
        {meals.map((entry) => (
          <li
            key={entry.index}
            className="flex w-28 shrink-0 flex-col gap-1.5"
          >
            <span className="bg-muted relative aspect-[5/4] w-full overflow-hidden rounded-lg">
              <Image
                src={entry.meal.imageUrl}
                alt=""
                fill
                sizes="112px"
                className="object-cover"
              />
            </span>
            <p className="line-clamp-1 text-xs font-medium tracking-tight">
              {entry.meal.name}
            </p>
          </li>
        ))}
      </ul>

      <div className="border-border/60 mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <span className="text-muted-foreground min-w-0 truncate text-xs">
          {skipped ? "Resumes after skip" : "Cooked fresh, packed cold"}
        </span>
        <Button
          size="xs"
          variant="outline"
          disabled
          className="shrink-0"
          title="Tracking opens on delivery day"
        >
          Track delivery
        </Button>
      </div>
    </div>
  )
}

function Label({
  children,
  icon: Icon,
}: {
  children: React.ReactNode
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.18em] uppercase">
      <Icon className="size-3.5" />
      {children}
    </span>
  )
}
