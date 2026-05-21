"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowLeftRight, Check, Lock } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"

import { SLOT_LABEL } from "@/components/order/utils"
import type { MealEntry } from "@/components/order/utils"
import type { MealItem, Tenant } from "@/lib/tenants/types"

import { formatLongDate } from "./utils"

export function DayDetailDialog({
  open,
  onOpenChange,
  tenant,
  date,
  dayEntries,
  locked,
  mealOverrides,
  onSwapMeal,
  onResetMeal,
  unlockDate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  tenant: Tenant
  date: Date | null
  dayEntries: MealEntry[]
  locked: boolean
  mealOverrides: Record<number, string>
  onSwapMeal: (index: number, mealId: string) => void
  onResetMeal: (index: number) => void
  unlockDate?: Date
}) {
  const [activeSwap, setActiveSwap] = React.useState<number | null>(null)

  React.useEffect(() => {
    if (!open) setActiveSwap(null)
  }, [open])

  if (dayEntries.length === 0) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent />
      </Dialog>
    )
  }

  const dayNumber = dayEntries[0]!.day
  const totals = dayEntries.reduce(
    (acc, e) => ({
      kcal: acc.kcal + e.meal.kcal,
      protein: acc.protein + e.meal.protein,
    }),
    { kcal: 0, protein: 0 }
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl" contentClassName="gap-0 p-0">
        <div className="flex flex-col gap-4 p-6">
          <DialogHeader className="gap-1.5">
            <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
              {date
                ? formatLongDate(date, tenant.locale)
                : `Day ${dayNumber}`}
            </p>
            <DialogTitle className="flex items-center gap-2 text-xl">
              Day in detail
              {locked ? (
                <Lock className="text-muted-foreground size-3.5" />
              ) : null}
            </DialogTitle>
            <DialogDescription>
              {dayEntries.length} meals · {totals.kcal} kcal ·{" "}
              {totals.protein}g protein
            </DialogDescription>
          </DialogHeader>

          {locked ? (
            <div className="border-border/60 bg-muted/40 flex items-start gap-2 rounded-lg border p-3 text-xs">
              <Lock className="text-muted-foreground mt-0.5 size-3.5 shrink-0" />
              <p className="text-muted-foreground">
                Meals lock once they're within a week of delivery.
                {unlockDate
                  ? ` Your next swap window opens ${formatLongDate(unlockDate, tenant.locale)}.`
                  : ""}
              </p>
            </div>
          ) : null}

          <ul className="flex flex-col gap-3">
            {dayEntries.map((entry) => {
              const alternatives = entry.meal.swapAlternativeIds
                .map((id) => tenant.menu.find((m) => m.id === id))
                .filter((m): m is MealItem => Boolean(m))
              const swappedId = mealOverrides[entry.index]
              const swapped = swappedId && swappedId !== entry.meal.id

              return (
                <li
                  key={entry.index}
                  className="border-border/70 flex flex-col gap-3 rounded-xl border p-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="bg-muted relative size-12 shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={entry.meal.imageUrl}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-muted-foreground text-[10px] tracking-wider uppercase">
                        {SLOT_LABEL[entry.slot]}
                        {swapped ? (
                          <span className="text-foreground ml-1.5">
                            · Swapped
                          </span>
                        ) : null}
                      </p>
                      <p className="line-clamp-1 text-sm font-medium tracking-tight">
                        {entry.meal.name}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {entry.meal.kcal} kcal · {entry.meal.protein}g protein
                      </p>
                    </div>
                    {locked ? (
                      <span className="text-muted-foreground inline-flex shrink-0 items-center gap-1 text-xs">
                        <Lock className="size-3" />
                        Locked
                      </span>
                    ) : alternatives.length > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() =>
                          setActiveSwap((cur) =>
                            cur === entry.index ? null : entry.index
                          )
                        }
                        aria-expanded={activeSwap === entry.index}
                      >
                        <ArrowLeftRight
                          className="size-3"
                          data-icon="inline-start"
                        />
                        {activeSwap === entry.index ? "Close" : "Change"}
                      </Button>
                    ) : null}
                  </div>

                  {!locked && activeSwap === entry.index ? (
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {alternatives.map((alt) => {
                        const currentId = swappedId ?? entry.meal.id
                        const isSelected = alt.id === currentId
                        const isOriginal = alt.id === entry.meal.id
                        return (
                          <li key={alt.id}>
                            <button
                              type="button"
                              onClick={() => {
                                if (isOriginal) {
                                  onResetMeal(entry.index)
                                } else {
                                  onSwapMeal(entry.index, alt.id)
                                }
                                setActiveSwap(null)
                              }}
                              aria-pressed={isSelected}
                              className={cn(
                                "flex w-full items-center gap-2.5 rounded-lg border p-2 text-left transition-colors",
                                isSelected
                                  ? "border-foreground/40 bg-muted/40"
                                  : "border-border/70 hover:border-foreground/30"
                              )}
                            >
                              <span className="bg-muted relative size-10 shrink-0 overflow-hidden rounded-md">
                                <Image
                                  src={alt.imageUrl}
                                  alt=""
                                  fill
                                  sizes="40px"
                                  className="object-cover"
                                />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-medium">
                                  {isOriginal ? `Keep ${alt.name}` : alt.name}
                                </span>
                                <span className="text-muted-foreground block text-[10px]">
                                  {alt.kcal} kcal · {alt.protein}g protein
                                </span>
                              </span>
                              {isSelected ? (
                                <Check className="text-foreground size-3.5 shrink-0" />
                              ) : null}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </div>

        <DialogFooter className="border-border/70 bg-muted/30 border-t px-6 py-3">
          <Button onClick={() => onOpenChange(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
