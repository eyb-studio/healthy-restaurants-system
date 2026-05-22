"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  Check,
  ChefHat,
  Eye,
  Printer,
  RefreshCcw,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

import type { Tenant } from "@/lib/tenants/types"

import { PrepRow } from "./prep-row"
import { formatIsoDate, formatLongDate, formatTime } from "./utils"
import type { PrepItem, PrepSummary } from "./utils"

type Day = "today" | "tomorrow"

export function KitchenView({
  tenant,
  prepList,
  summary,
}: {
  tenant: Tenant
  prepList: PrepItem[]
  summary: PrepSummary
}) {
  const [day, setDay] = React.useState<Day>("today")
  const [markedIds, setMarkedIds] = React.useState<Set<string>>(new Set())
  const [completedAt, setCompletedAt] = React.useState<Date | null>(null)

  const today = React.useMemo(() => new Date(), [])
  const tomorrow = React.useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    return d
  }, [])

  const currentDate = day === "today" ? today : tomorrow
  const isReadOnly = day === "tomorrow"
  const dateIso = formatIsoDate(currentDate)

  const allMarked =
    prepList.length > 0 &&
    prepList.every((item) => markedIds.has(item.meal.id))

  const handleMarkAll = () => {
    setMarkedIds(new Set(prepList.map((i) => i.meal.id)))
    setCompletedAt(new Date())
  }

  const toggleRow = (mealId: string) => {
    setMarkedIds((prev) => {
      const next = new Set(prev)
      if (next.has(mealId)) {
        next.delete(mealId)
      } else {
        next.add(mealId)
      }
      return next
    })
    setCompletedAt(null)
  }

  const labelsHref = `/${tenant.id}/kitchen/labels?date=${dateIso}`

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-10 md:px-10">
      <section className="flex flex-col gap-3">
        <p className="text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.2em] uppercase">
          <ChefHat className="size-3.5" />
          Kitchen · {day}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-4xl font-medium tracking-tight md:text-5xl">
            {formatLongDate(currentDate, tenant.locale)}
          </h1>
          <DayTabs day={day} onChange={setDay} />
        </div>
        <p className="text-muted-foreground text-sm">
          <span className="text-foreground font-medium tabular-nums">
            {summary.totalPortions}
          </span>{" "}
          portions ·{" "}
          <span className="text-foreground font-medium tabular-nums">
            {summary.uniqueMeals}
          </span>{" "}
          unique meals ·{" "}
          <span className="text-foreground font-medium tabular-nums">
            {summary.uniqueCustomers}
          </span>{" "}
          customers
        </p>
        {isReadOnly ? (
          <p className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
            <Eye className="size-3" />
            <span>Preview only — tomorrow&apos;s prep isn&apos;t actionable yet.</span>
          </p>
        ) : null}
        {summary.swaps > 0 ? (
          <p className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
            <RefreshCcw className="size-3" />
            <span>
              <span className="text-foreground font-medium tabular-nums">
                {summary.swaps}
              </span>{" "}
              meal{summary.swaps === 1 ? "" : "s"} auto-substituted for
              allergens
            </span>
          </p>
        ) : null}

        {prepList.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button asChild size="sm" variant="outline">
              <Link href={labelsHref}>
                <Printer className="size-3.5" data-icon="inline-start" />
                Print all {summary.totalPortions} labels
                <ArrowRight className="size-3.5" data-icon="inline-end" />
              </Link>
            </Button>
          </div>
        ) : null}
      </section>

      {prepList.length > 0 ? (
        <ol className="flex flex-col gap-2">
          {prepList.map((item) => (
            <PrepRow
              key={item.meal.id}
              item={item}
              marked={markedIds.has(item.meal.id)}
              readOnly={isReadOnly}
              onToggleMark={isReadOnly ? undefined : () => toggleRow(item.meal.id)}
              printHref={`${labelsHref}&meal=${item.meal.id}`}
            />
          ))}
        </ol>
      ) : (
        <div className="border-border/60 flex flex-col items-center gap-2 rounded-2xl border border-dashed py-16 text-center">
          <ChefHat className="text-muted-foreground size-6" />
          <p className="text-base font-medium tracking-tight">
            Quiet {day === "today" ? "morning" : "day"}.
          </p>
          <p className="text-muted-foreground text-sm">
            No active subscriptions need prep {day === "today" ? "today" : "tomorrow"}.
          </p>
        </div>
      )}

      {prepList.length > 0 && !isReadOnly ? (
        <div className="flex flex-col items-center gap-2 pt-2">
          <Button
            size="lg"
            disabled={allMarked}
            onClick={handleMarkAll}
            className="min-w-64"
          >
            {allMarked && completedAt ? (
              <>
                <Check className="size-4" data-icon="inline-start" />
                All prepared at {formatTime(completedAt, tenant.locale)}
              </>
            ) : (
              <>Mark all prepared</>
            )}
          </Button>
          <p className="text-muted-foreground text-xs">
            {allMarked
              ? "Owner will see this on the dashboard."
              : "Sends a daily summary to the owner."}
          </p>
        </div>
      ) : null}
    </main>
  )
}

function DayTabs({
  day,
  onChange,
}: {
  day: Day
  onChange: (next: Day) => void
}) {
  return (
    <div
      role="tablist"
      aria-label="Kitchen day"
      className="border-border bg-muted/30 inline-flex shrink-0 overflow-hidden rounded-full border p-0.5 text-sm"
    >
      <DayTab active={day === "today"} onClick={() => onChange("today")} label="Today" />
      <DayTab
        active={day === "tomorrow"}
        onClick={() => onChange("tomorrow")}
        label="Tomorrow"
      />
    </div>
  )
}

function DayTab({
  active,
  onClick,
  label,
}: {
  active: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "rounded-full px-3.5 py-1 transition-colors",
        active
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      {label}
    </button>
  )
}
