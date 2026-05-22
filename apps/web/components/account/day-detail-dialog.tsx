"use client"

import * as React from "react"
import Image from "next/image"
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Lock,
  MessageSquareText,
} from "lucide-react"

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

import type { MealEntry } from "@/components/order/utils"
import { NOTE_MAX_LENGTH } from "@/components/order/utils"
import { ALLERGEN_LABEL, findConflicts } from "@/lib/allergens"
import { getSlotLabel } from "@/lib/slots"
import type { Allergen, MealItem, MealSlot, Tenant } from "@/lib/tenants/types"

import { formatLongDate } from "./utils"

export function DayDetailDialog({
  open,
  onOpenChange,
  tenant,
  date,
  dayEntries,
  mealSlots,
  allergens,
  locked,
  mealOverrides,
  onSwapMeal,
  onResetMeal,
  onSaveNote,
  swapLockHours,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  tenant: Tenant
  date: Date | null
  dayEntries: MealEntry[]
  mealSlots: MealSlot[]
  allergens: Allergen[]
  locked: boolean
  mealOverrides: Record<number, string>
  onSwapMeal: (index: number, mealId: string) => void
  onResetMeal: (index: number) => void
  onSaveNote: (index: number, note: string) => void
  swapLockHours: number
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
                Meals lock once they&apos;re within {swapLockHours} hours of
                delivery. Later days in your plan stay editable.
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
              const activeMeal =
                tenant.menu.find((m) => m.id === (swappedId ?? entry.meal.id)) ??
                entry.meal
              const conflicts = findConflicts(activeMeal.allergens, allergens)

              return (
                <li
                  key={entry.index}
                  className={cn(
                    "border-border/70 flex flex-col gap-3 rounded-xl border p-3",
                    conflicts.length > 0 &&
                      "border-red-500/30 bg-red-500/5"
                  )}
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
                        {getSlotLabel(
                          mealSlots.indexOf(entry.slot),
                          mealSlots.length
                        )}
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
                        {entry.portion?.macros.kcal ?? entry.meal.kcal} kcal ·{" "}
                        {entry.portion?.macros.protein ?? entry.meal.protein}g
                        protein
                      </p>
                      {entry.portion &&
                      (entry.portion.assignment.tier !== "standard" ||
                        entry.portion.assignment.proteinBoost !== "none" ||
                        entry.portion.assignment.carbBoost !== "none") ? (
                        <p className="text-foreground/80 mt-0.5 text-[10px] font-medium tracking-wide">
                          {entry.portion.assignment.tier === "bulk"
                            ? "Bulk portion"
                            : entry.portion.assignment.tier === "cut"
                              ? "Cut portion"
                              : "Standard portion"}
                          {entry.portion.assignment.proteinBoost !== "none"
                            ? ` · +${entry.portion.proteinBoostGrams}g protein`
                            : ""}
                          {entry.portion.assignment.carbBoost !== "none"
                            ? ` · +${entry.portion.carbBoostGrams}g carbs`
                            : ""}
                        </p>
                      ) : null}
                      {conflicts.length > 0 ? (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-red-700 dark:text-red-300">
                          <AlertTriangle className="size-2.5" />
                          Contains{" "}
                          {conflicts
                            .map((a) => ALLERGEN_LABEL[a])
                            .join(", ")}
                        </p>
                      ) : null}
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

                  {!locked ? (
                    <NoteField
                      key={`note-${entry.index}`}
                      initial={entry.note}
                      onSave={(note) => onSaveNote(entry.index, note)}
                    />
                  ) : entry.note ? (
                    <p className="text-muted-foreground border-border/60 inline-flex items-start gap-1.5 border-t pt-2 text-xs">
                      <MessageSquareText className="mt-0.5 size-3 shrink-0" />
                      <span>{entry.note}</span>
                    </p>
                  ) : null}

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

function NoteField({
  initial,
  onSave,
}: {
  initial: string
  onSave: (note: string) => void
}) {
  const [value, setValue] = React.useState(initial)
  const [open, setOpen] = React.useState(initial.length > 0)
  const dirty = value.trim() !== initial.trim()

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1.5 text-xs underline-offset-2 hover:underline"
      >
        <MessageSquareText className="size-3" />
        Add note for the chef
      </button>
    )
  }

  return (
    <div className="border-border/60 flex flex-col gap-1.5 border-t pt-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-muted-foreground inline-flex items-center gap-1.5 text-[10px] font-medium tracking-wider uppercase">
          <MessageSquareText className="size-2.5" />
          Note for the chef
        </span>
        <span className="text-muted-foreground text-[10px] tabular-nums">
          {value.length} / {NOTE_MAX_LENGTH}
        </span>
      </div>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value.slice(0, NOTE_MAX_LENGTH))}
        rows={2}
        placeholder="e.g. dressing on the side, extra spicy, no onion…"
        className="bg-background placeholder:text-muted-foreground/60 border-border focus-visible:border-foreground/40 focus-visible:ring-foreground/20 w-full rounded-lg border px-3 py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2"
      />
      {dirty ? (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setValue(initial)}
            className="text-muted-foreground hover:text-foreground text-[11px] underline-offset-2 hover:underline"
          >
            Cancel
          </button>
          <Button
            type="button"
            size="xs"
            onClick={() => {
              onSave(value)
            }}
          >
            Save note
          </Button>
        </div>
      ) : null}
    </div>
  )
}
