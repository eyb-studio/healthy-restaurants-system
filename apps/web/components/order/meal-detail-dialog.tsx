"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowLeftRight, Check, Sparkles } from "lucide-react"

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

import type { Allergen, MealItem } from "@/lib/tenants/types"

import type { CustomizeFlags, MealEntry } from "./utils"
import { SLOT_LABEL, getAlternatives } from "./utils"

const ALLERGEN_LABEL: Record<Allergen, string> = {
  gluten: "Gluten",
  dairy: "Dairy",
  nuts: "Nuts",
  eggs: "Eggs",
  soy: "Soy",
  shellfish: "Shellfish",
  fish: "Fish",
  sesame: "Sesame",
}

export function MealDetailDialog({
  entry,
  menu,
  open,
  onOpenChange,
  onSave,
}: {
  entry: MealEntry | null
  menu: MealItem[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (
    index: number,
    update: { swappedMealId?: string; flags: CustomizeFlags }
  ) => void
}) {
  const [draftMealId, setDraftMealId] = React.useState<string | null>(null)
  const [draftFlags, setDraftFlags] = React.useState<CustomizeFlags>({
    noNuts: false,
    noDairy: false,
    lessSpice: false,
  })

  React.useEffect(() => {
    if (entry) {
      setDraftMealId(entry.meal.id)
      setDraftFlags(entry.flags)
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

  const handleSave = () => {
    const originalId = entry.meal.id
    const swappedMealId =
      draftMealId && draftMealId !== originalId ? draftMealId : undefined
    onSave(entry.index, { swappedMealId, flags: draftFlags })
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
              Day {entry.day} · {SLOT_LABEL[entry.slot]}
            </p>
            <DialogTitle className="text-2xl">{currentMeal.name}</DialogTitle>
            <DialogDescription>
              {currentMeal.ingredients.join(" · ")}
            </DialogDescription>
          </DialogHeader>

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
                {currentMeal.allergens.map((a) => (
                  <Badge key={a} variant="muted">
                    {ALLERGEN_LABEL[a]}
                  </Badge>
                ))}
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
                  label="Keep original"
                />
                {alternatives.map((alt) => (
                  <SwapOption
                    key={alt.id}
                    meal={alt}
                    selected={draftMealId === alt.id}
                    onSelect={() => setDraftMealId(alt.id)}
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
  label,
}: {
  meal: MealItem
  selected: boolean
  onSelect: () => void
  label?: string
}) {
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
            : "border-border/70 hover:border-foreground/30"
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
