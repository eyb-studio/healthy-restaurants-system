"use client"

import * as React from "react"
import Image from "next/image"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  MessageSquareText,
  Sparkles,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { findConflicts } from "@/lib/allergens"
import type { CustomerMacroPlan } from "@/lib/macros"
import { addIsoDays, todayIso } from "@/lib/schedule"
import { getSlotLabelForPackage } from "@/lib/slots"
import type { Allergen, MealItem, Package, Tenant } from "@/lib/tenants/types"

import { MealDetailDialog } from "./meal-detail-dialog"
import type {
  MealEntry,
  OrderOverride,
  CustomizeFlags,
} from "./utils"
import { groupByDay, resolveMeals } from "./utils"

export function StepReview({
  tenant,
  pkg,
  allergens,
  macroProfile,
  overrides,
  onSaveOverride,
  onBack,
  onContinue,
}: {
  tenant: Tenant
  pkg: Package
  allergens: Allergen[]
  macroProfile: CustomerMacroPlan | null
  overrides: Record<number, OrderOverride>
  onSaveOverride: (
    index: number,
    update: { swappedMealId?: string; flags: CustomizeFlags; note: string }
  ) => void
  onBack: () => void
  onContinue: () => void
}) {
  // Prospective order: first delivery is the day after checkout (offset 1).
  const startIsoDate = React.useMemo(() => addIsoDays(todayIso(), 1), [])
  const entries = React.useMemo(
    () =>
      resolveMeals(
        pkg,
        tenant.menu,
        tenant.schedule,
        startIsoDate,
        overrides,
        {
          id: "draft",
          allergens,
          macroProfile,
        },
        tenant.ingredients
      ),
    [
      pkg,
      tenant.menu,
      tenant.schedule,
      tenant.ingredients,
      startIsoDate,
      overrides,
      allergens,
      macroProfile,
    ]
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
            pkg={pkg}
            allergens={allergens}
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
        mealSlots={pkg.mealSlots}
        allergens={allergens}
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
  pkg,
  allergens,
  entries,
  onOpen,
}: {
  pkg: Package
  allergens: Allergen[]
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
          <MealCard
            key={entry.index}
            pkg={pkg}
            allergens={allergens}
            entry={entry}
            onOpen={onOpen}
          />
        ))}
      </ul>
    </li>
  )
}

function MealCard({
  pkg,
  allergens,
  entry,
  onOpen,
}: {
  pkg: Package
  allergens: Allergen[]
  entry: MealEntry
  onOpen: (entry: MealEntry) => void
}) {
  const customized =
    entry.flags.noNuts || entry.flags.noDairy || entry.flags.lessSpice
  const conflicts = findConflicts(entry.meal.allergens, allergens)
  const hasConflict = conflicts.length > 0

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
          {hasConflict ? (
            <span className="bg-red-500/90 text-white absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold tracking-wider uppercase">
              <AlertTriangle className="size-2.5" />
              Contains {conflicts.join(", ")}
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
            {getSlotLabelForPackage(pkg, entry.slot)}
          </p>
          <p className="line-clamp-1 text-sm font-medium tracking-tight">
            {entry.meal.name}
          </p>
          <p className="text-muted-foreground text-xs">
            {entry.meal.kcal} kcal · {entry.meal.protein}g protein
          </p>
          {entry.note ? (
            <p className="text-muted-foreground mt-0.5 inline-flex items-start gap-1 text-[10px]">
              <MessageSquareText className="mt-0.5 size-2.5 shrink-0" />
              <span className="line-clamp-2">{entry.note}</span>
            </p>
          ) : null}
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
