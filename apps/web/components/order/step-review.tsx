"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import type { MealItem, Package, Tenant } from "@/lib/tenants/types"

import { MealDetailDialog } from "./meal-detail-dialog"
import type {
  MealEntry,
  OrderOverride,
  CustomizeFlags,
} from "./utils"
import { SLOT_LABEL, groupByDay, resolveMeals } from "./utils"

export function StepReview({
  tenant,
  pkg,
  overrides,
  onSaveOverride,
  onBack,
  onContinue,
}: {
  tenant: Tenant
  pkg: Package
  overrides: Record<number, OrderOverride>
  onSaveOverride: (
    index: number,
    update: { swappedMealId?: string; flags: CustomizeFlags }
  ) => void
  onBack: () => void
  onContinue: () => void
}) {
  const entries = React.useMemo(
    () => resolveMeals(pkg, tenant.menu, overrides),
    [pkg, tenant.menu, overrides]
  )
  const days = React.useMemo(() => groupByDay(entries), [entries])

  const totalWeeks = Math.max(1, Math.ceil(pkg.durationDays / 7))
  const [activeWeek, setActiveWeek] = React.useState(1)
  const weekDays = days.slice((activeWeek - 1) * 7, activeWeek * 7)

  const [activeEntry, setActiveEntry] = React.useState<MealEntry | null>(null)

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10 md:px-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-3">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
            Step 2 of 3
          </p>
          <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
            Review your meal plan
          </h1>
          <p className="text-muted-foreground max-w-prose text-sm">
            Tap any meal to swap it, mark allergies, or tweak spice. Macros
            update live below.
          </p>
        </div>
        <Button onClick={onContinue} className="self-start sm:self-end">
          Continue to checkout
          <ArrowRight className="size-4" data-icon="inline-end" />
        </Button>
      </header>

      {totalWeeks > 1 ? (
        <WeekTabs
          total={totalWeeks}
          active={activeWeek}
          onChange={setActiveWeek}
        />
      ) : null}

      <ol className="flex flex-col gap-4">
        {weekDays.map((dayEntries) => (
          <DaySection
            key={dayEntries[0]!.day}
            entries={dayEntries}
            onOpen={setActiveEntry}
          />
        ))}
      </ol>

      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="size-4" data-icon="inline-start" />
          Back
        </Button>
        <Button size="lg" onClick={onContinue}>
          Continue to checkout
          <ArrowRight className="size-4" data-icon="inline-end" />
        </Button>
      </div>

      <MealDetailDialog
        entry={activeEntry}
        menu={tenant.menu}
        open={Boolean(activeEntry)}
        onOpenChange={(open) => {
          if (!open) setActiveEntry(null)
        }}
        onSave={onSaveOverride}
      />
    </div>
  )
}

function WeekTabs({
  total,
  active,
  onChange,
}: {
  total: number
  active: number
  onChange: (week: number) => void
}) {
  return (
    <div className="border-border/70 flex items-center gap-1 border-b">
      {Array.from({ length: total }, (_, i) => i + 1).map((w) => (
        <button
          key={w}
          type="button"
          onClick={() => onChange(w)}
          aria-current={w === active ? "page" : undefined}
          className={cn(
            "relative px-3 pb-2 text-sm transition-colors",
            w === active
              ? "text-foreground font-medium"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Week {w}
          {w === active ? (
            <span
              aria-hidden
              className="bg-foreground absolute right-0 -bottom-px left-0 h-px"
            />
          ) : null}
        </button>
      ))}
    </div>
  )
}

function DaySection({
  entries,
  onOpen,
}: {
  entries: MealEntry[]
  onOpen: (entry: MealEntry) => void
}) {
  const day = entries[0]!.day
  const totals = sumMacros(entries.map((e) => e.meal))
  return (
    <li className={cn(cardVariants({ variant: "elevated" }), "overflow-hidden")}>
      <div className="border-border/60 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b px-5 py-3">
        <p className="text-xs font-semibold tracking-[0.18em] uppercase">
          Day {day}
        </p>
        <p className="text-muted-foreground text-xs">
          {entries.length} meals · {totals.kcal} kcal · {totals.protein}g protein · {totals.carbs}g carbs · {totals.fat}g fat
        </p>
      </div>
      <ul className="grid gap-px sm:grid-cols-2 lg:grid-cols-4">
        {entries.map((entry) => (
          <MealCard key={entry.index} entry={entry} onOpen={onOpen} />
        ))}
      </ul>
    </li>
  )
}

function MealCard({
  entry,
  onOpen,
}: {
  entry: MealEntry
  onOpen: (entry: MealEntry) => void
}) {
  const customized =
    entry.flags.noNuts || entry.flags.noDairy || entry.flags.lessSpice

  return (
    <li className="bg-background">
      <button
        type="button"
        onClick={() => onOpen(entry)}
        className="group flex w-full flex-col gap-2 p-3 text-left transition-colors hover:bg-muted/30"
      >
        <div className="bg-muted relative aspect-[5/4] w-full overflow-hidden rounded-lg">
          <Image
            src={entry.meal.imageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 20vw, (min-width: 640px) 40vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {entry.swapped ? (
            <span
              className="absolute top-2 left-2 rounded-full px-2 py-0.5 text-[9px] font-semibold tracking-wider uppercase"
              style={{
                background: "var(--brand-secondary, var(--brand-accent))",
                color: "#0F0F0F",
              }}
            >
              Swapped
            </span>
          ) : null}
          {customized ? (
            <span className="bg-foreground/85 text-background absolute top-2 right-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold tracking-wider uppercase">
              <Sparkles className="size-2.5" />
              Custom
            </span>
          ) : null}
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-muted-foreground text-[10px] tracking-wider uppercase">
            {SLOT_LABEL[entry.slot]}
          </p>
          <p className="line-clamp-1 text-sm font-medium tracking-tight">
            {entry.meal.name}
          </p>
          <p className="text-muted-foreground text-xs">
            {entry.meal.kcal} kcal · {entry.meal.protein}g protein
          </p>
        </div>
      </button>
    </li>
  )
}

function sumMacros(meals: MealItem[]): {
  kcal: number
  protein: number
  carbs: number
  fat: number
} {
  return meals.reduce(
    (acc, m) => ({
      kcal: acc.kcal + m.kcal,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  )
}
