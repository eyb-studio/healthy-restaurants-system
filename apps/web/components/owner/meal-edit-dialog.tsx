"use client"

import * as React from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"

import type { Allergen, MealItem } from "@/lib/tenants/types"
import { newMealId } from "@/lib/tenants/content-overrides"

const ALL_ALLERGENS: Allergen[] = [
  "gluten",
  "dairy",
  "nuts",
  "eggs",
  "soy",
  "shellfish",
  "fish",
  "sesame",
]

type Mode = { kind: "edit"; meal: MealItem } | { kind: "create" }

const EMPTY: MealItem = {
  id: "",
  name: "",
  imageUrl: "",
  kcal: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  ingredients: [],
  allergens: [],
  swapAlternativeIds: [],
  tags: [],
}

export function MealEditDialog({
  open,
  onOpenChange,
  mode,
  onSave,
  onDelete,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: Mode | null
  onSave: (meal: MealItem) => void
  onDelete?: (id: string) => void
}) {
  const [draft, setDraft] = React.useState<MealItem>(EMPTY)

  React.useEffect(() => {
    if (!open || !mode) return
    setDraft(mode.kind === "edit" ? { ...mode.meal } : { ...EMPTY })
  }, [open, mode])

  if (!mode) return null
  const isCreate = mode.kind === "create"

  function update<K extends keyof MealItem>(key: K, value: MealItem[K]) {
    setDraft((d) => ({ ...d, [key]: value }))
  }

  function toggleAllergen(a: Allergen) {
    setDraft((d) => ({
      ...d,
      allergens: d.allergens.includes(a)
        ? d.allergens.filter((x) => x !== a)
        : [...d.allergens, a],
    }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const name = draft.name.trim()
    if (!name) return
    const id = isCreate ? newMealId(name) : draft.id
    onSave({ ...draft, name, id })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isCreate ? "Add meal" : "Edit meal"}</DialogTitle>
          <DialogDescription>
            Updates apply across the customer journey, dashboard, and kitchen.
          </DialogDescription>
        </DialogHeader>

        <form
          id="meal-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Name"
              value={draft.name}
              onChange={(v) => update("name", v)}
              placeholder="Grilled Chicken & Veggies"
            />
            <Field
              label="Image URL"
              value={draft.imageUrl}
              onChange={(v) => update("imageUrl", v)}
              placeholder="/diet-box/1.webp or https://..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <NumberField label="kcal" value={draft.kcal} onChange={(v) => update("kcal", v)} />
            <NumberField label="protein (g)" value={draft.protein} onChange={(v) => update("protein", v)} />
            <NumberField label="carbs (g)" value={draft.carbs} onChange={(v) => update("carbs", v)} />
            <NumberField label="fat (g)" value={draft.fat} onChange={(v) => update("fat", v)} />
          </div>

          <Field
            label="Ingredients (comma-separated)"
            value={draft.ingredients.join(", ")}
            onChange={(v) =>
              update(
                "ingredients",
                v
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              )
            }
            placeholder="Chicken breast, Broccoli, Olive oil"
          />

          <Field
            label="Tags (comma-separated)"
            value={(draft.tags ?? []).join(", ")}
            onChange={(v) =>
              update(
                "tags",
                v
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              )
            }
            placeholder="high-protein, low-carb"
          />

          <div className="flex flex-col gap-2">
            <label className="text-muted-foreground text-xs font-medium">
              Allergens
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_ALLERGENS.map((a) => {
                const active = draft.allergens.includes(a)
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAllergen(a)}
                    aria-pressed={active}
                    className="border-border rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide capitalize transition-colors aria-pressed:bg-foreground aria-pressed:text-background"
                  >
                    {a}
                  </button>
                )
              })}
            </div>
          </div>
        </form>

        <DialogFooter className="sm:justify-between">
          {!isCreate && onDelete ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                onDelete(draft.id)
                onOpenChange(false)
              }}
            >
              Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" form="meal-form">
              {isCreate ? "Add meal" : "Save"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-background placeholder:text-muted-foreground/60 focus-visible:border-foreground/40 focus-visible:ring-foreground/20 w-full rounded-lg border border-border px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2"
      />
    </label>
  )
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10)
          onChange(Number.isFinite(n) ? n : 0)
        }}
        className="bg-background focus-visible:border-foreground/40 focus-visible:ring-foreground/20 w-full rounded-lg border border-border px-3 py-2 text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2"
      />
    </label>
  )
}
