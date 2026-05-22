"use client"

import * as React from "react"
import Image from "next/image"
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Sparkles,
} from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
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

import { ALLERGEN_LABEL, findConflicts } from "@/lib/allergens"
import { formatMealIngredients } from "@/lib/ingredients"
import { getSlotLabel } from "@/lib/slots"
import { useTenant } from "@/components/tenant-provider"
import type { Allergen, MealItem, MealSlot } from "@/lib/tenants/types"

import type { CustomizeFlags, MealEntry } from "./utils"
import { NOTE_MAX_LENGTH, getAlternatives } from "./utils"

export function MealDetailDialog({
  entry,
  menu,
  mealSlots,
  allergens,
  open,
  onOpenChange,
  onSave,
}: {
  entry: MealEntry | null
  menu: MealItem[]
  mealSlots: MealSlot[]
  allergens: Allergen[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (
    index: number,
    update: { swappedMealId?: string; flags: CustomizeFlags; note: string }
  ) => void
}) {
  const tenant = useTenant()
  const [draftMealId, setDraftMealId] = React.useState<string | null>(null)
  const [draftFlags, setDraftFlags] = React.useState<CustomizeFlags>({
    noNuts: false,
    noDairy: false,
    lessSpice: false,
  })
  const [draftNote, setDraftNote] = React.useState("")

  React.useEffect(() => {
    if (entry) {
      setDraftMealId(entry.meal.id)
      setDraftFlags(entry.flags)
      setDraftNote(entry.note)
    }
  }, [entry])

  if (!entry) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent />
      </Dialog>
    )
  }

  const currentMeal = menu.find((m) => m.id === draftMealId) ?? entry.meal
  const alternatives = getAlternatives(entry.meal, menu).filter(
    (m) => m.id !== entry.meal.id
  )
  const currentConflicts = findConflicts(currentMeal.allergens, allergens)

  const handleSave = () => {
    const originalId = entry.meal.id
    const swappedMealId =
      draftMealId && draftMealId !== originalId ? draftMealId : undefined
    onSave(entry.index, {
      swappedMealId,
      flags: draftFlags,
      note: draftNote,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" contentClassName="gap-0 p-0">
        <div className="bg-muted relative aspect-[16/9] w-full shrink-0">
          <Image
            src={currentMeal.imageUrl}
            alt={currentMeal.name}
            fill
            sizes="(min-width: 768px) 640px, 100vw"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col gap-5 p-6">
          <DialogHeader className="gap-2">
            <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
              Day {entry.day} ·{" "}
              {getSlotLabel(mealSlots.indexOf(entry.slot), mealSlots.length)}
            </p>
            <DialogTitle className="text-2xl">{currentMeal.name}</DialogTitle>
            <DialogDescription>
              {formatMealIngredients(currentMeal, tenant.ingredients)}
            </DialogDescription>
          </DialogHeader>

          {currentConflicts.length > 0 ? (
            <div className="border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300 flex items-start gap-2 rounded-xl border px-3 py-2 text-sm">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p>
                Contains{" "}
                <strong>
                  {currentConflicts.map((a) => ALLERGEN_LABEL[a]).join(", ")}
                </strong>
                . Pick a swap below or update your allergens.
              </p>
            </div>
          ) : null}

          <div className="grid grid-cols-4 gap-3">
            <MacroChip value={currentMeal.kcal} unit="kcal" label="Calories" />
            <MacroChip value={currentMeal.protein} unit="g" label="Protein" />
            <MacroChip value={currentMeal.carbs} unit="g" label="Carbs" />
            <MacroChip value={currentMeal.fat} unit="g" label="Fat" />
          </div>

          {currentMeal.allergens.length > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
                Contains
              </p>
              <div className="flex flex-wrap gap-1.5">
                {currentMeal.allergens.map((a) => {
                  const conflict = allergens.includes(a)
                  return (
                    <Badge
                      key={a}
                      variant="muted"
                      className={cn(
                        conflict &&
                          "bg-red-500/15 text-red-700 dark:text-red-300"
                      )}
                    >
                      {ALLERGEN_LABEL[a]}
                    </Badge>
                  )
                })}
              </div>
            </div>
          ) : null}

          {alternatives.length > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-[0.18em] uppercase">
                <ArrowLeftRight className="size-3" />
                Swap for
              </p>
              <ul className="grid gap-2 sm:grid-cols-2">
                <SwapOption
                  meal={entry.meal}
                  selected={draftMealId === entry.meal.id}
                  onSelect={() => setDraftMealId(entry.meal.id)}
                  conflicts={findConflicts(entry.meal.allergens, allergens)}
                  label="Keep original"
                />
                {alternatives.map((alt) => (
                  <SwapOption
                    key={alt.id}
                    meal={alt}
                    selected={draftMealId === alt.id}
                    onSelect={() => setDraftMealId(alt.id)}
                    conflicts={findConflicts(alt.allergens, allergens)}
                  />
                ))}
              </ul>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-[0.18em] uppercase">
              <Sparkles className="size-3" />
              Customize
            </p>
            <div className="flex flex-wrap gap-2">
              <FlagToggle
                checked={draftFlags.noNuts}
                onToggle={() =>
                  setDraftFlags((f) => ({ ...f, noNuts: !f.noNuts }))
                }
                label="No nuts"
              />
              <FlagToggle
                checked={draftFlags.noDairy}
                onToggle={() =>
                  setDraftFlags((f) => ({ ...f, noDairy: !f.noDairy }))
                }
                label="No dairy"
              />
              <FlagToggle
                checked={draftFlags.lessSpice}
                onToggle={() =>
                  setDraftFlags((f) => ({ ...f, lessSpice: !f.lessSpice }))
                }
                label="Less spice"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
                Note for the chef
              </p>
              <span
                className={cn(
                  "text-muted-foreground text-[10px] tabular-nums",
                  draftNote.length > NOTE_MAX_LENGTH - 20 &&
                    "text-foreground font-medium"
                )}
              >
                {draftNote.length} / {NOTE_MAX_LENGTH}
              </span>
            </div>
            <textarea
              value={draftNote}
              onChange={(e) =>
                setDraftNote(e.target.value.slice(0, NOTE_MAX_LENGTH))
              }
              rows={2}
              placeholder="e.g. dressing on the side, extra spicy, no onion…"
              className="bg-background placeholder:text-muted-foreground/60 border-border focus-visible:border-foreground/40 focus-visible:ring-foreground/20 w-full rounded-lg border px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2"
            />
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save</Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function MacroChip({
  value,
  unit,
  label,
}: {
  value: number
  unit: string
  label: string
}) {
  return (
    <div className="border-border/70 bg-card flex flex-col gap-0.5 rounded-xl border p-3">
      <p className="text-base font-medium tracking-tight tabular-nums">
        {value}
        <span className="text-muted-foreground ml-0.5 text-xs">{unit}</span>
      </p>
      <p className="text-muted-foreground text-[10px] tracking-wider uppercase">
        {label}
      </p>
    </div>
  )
}

function SwapOption({
  meal,
  selected,
  onSelect,
  conflicts,
  label,
}: {
  meal: MealItem
  selected: boolean
  onSelect: () => void
  conflicts: Allergen[]
  label?: string
}) {
  const hasConflict = conflicts.length > 0
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={cn(
          "flex w-full items-center gap-3 rounded-xl border p-2 pr-3 text-left transition-colors",
          selected
            ? "border-foreground/40 bg-muted/40"
            : "border-border/70 hover:border-foreground/30",
          hasConflict && "border-red-500/30"
        )}
      >
        <span className="bg-muted relative size-12 shrink-0 overflow-hidden rounded-lg">
          <Image
            src={meal.imageUrl}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">
            {label ?? meal.name}
          </span>
          <span className="text-muted-foreground block text-xs">
            {meal.kcal} kcal · {meal.protein}g protein
          </span>
          {hasConflict ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-red-700 dark:text-red-300">
              <AlertTriangle className="size-2.5" />
              Contains {conflicts.map((a) => ALLERGEN_LABEL[a]).join(", ")}
            </span>
          ) : null}
        </span>
        {selected ? (
          <Check className="text-foreground size-4 shrink-0" />
        ) : null}
      </button>
    </li>
  )
}

function FlagToggle({
  checked,
  onToggle,
  label,
}: {
  checked: boolean
  onToggle: () => void
  label: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors",
        checked
          ? "border-foreground/40 bg-foreground text-background"
          : "border-border bg-background text-muted-foreground hover:text-foreground"
      )}
    >
      <span
        className={cn(
          "flex size-3.5 items-center justify-center rounded-full border",
          checked ? "border-background bg-background" : "border-border"
        )}
        aria-hidden
      >
        {checked ? (
          <Check className="text-foreground size-2.5" />
        ) : null}
      </span>
      {label}
    </button>
  )
}
