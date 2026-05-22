"use client"

import * as React from "react"
import { Check, Plus, X } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@workspace/ui/components/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"

import { ImageDropZone } from "@/components/image-drop-zone"
import { useTenant } from "@/components/tenant-provider"
import { formatPrice } from "@/lib/format"
import { mealCost } from "@/lib/ingredients"
import type {
  Allergen,
  Ingredient,
  MealIngredientLine,
  MealItem,
} from "@/lib/tenants/types"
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
  const tenant = useTenant()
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
          <Field
            id="meal-name"
            label="Name"
            value={draft.name}
            onChange={(v) => update("name", v)}
            placeholder="Grilled Chicken & Veggies"
          />

          <ImageDropZone
            value={draft.imageUrl}
            onChange={(v) => update("imageUrl", v)}
            label="Photo"
            helpText="Stored inline with the meal so it shows on the customer journey, kitchen view, and label."
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <NumberField
              id="meal-kcal"
              label="kcal"
              value={draft.kcal}
              onChange={(v) => update("kcal", v)}
            />
            <NumberField
              id="meal-protein"
              label="protein (g)"
              value={draft.protein}
              onChange={(v) => update("protein", v)}
            />
            <NumberField
              id="meal-carbs"
              label="carbs (g)"
              value={draft.carbs}
              onChange={(v) => update("carbs", v)}
            />
            <NumberField
              id="meal-fat"
              label="fat (g)"
              value={draft.fat}
              onChange={(v) => update("fat", v)}
            />
          </div>

          <IngredientsEditor
            lines={draft.ingredients}
            catalog={tenant.ingredients}
            onChange={(lines) => update("ingredients", lines)}
          />

          <div className="border-border/60 bg-muted/30 flex items-center justify-between rounded-lg border px-3 py-2 text-xs">
            <span className="text-muted-foreground">
              Live COGS · ingredient notes not priced
            </span>
            <span className="font-medium tabular-nums">
              {formatPrice(mealCost(draft, tenant.ingredients), tenant)}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="meal-notes">
              Ingredient notes (free text, e.g. &quot;salt to taste&quot;)
            </Label>
            <Textarea
              id="meal-notes"
              value={draft.ingredientNotes ?? ""}
              onChange={(e) =>
                update("ingredientNotes", e.target.value || undefined)
              }
              placeholder="Fresh herbs, seasoning, garnish…"
              rows={2}
            />
          </div>

          <Field
            id="meal-tags"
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
            <Label>Allergens</Label>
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
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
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

function IngredientsEditor({
  lines,
  catalog,
  onChange,
}: {
  lines: MealIngredientLine[]
  catalog: Ingredient[]
  onChange: (lines: MealIngredientLine[]) => void
}) {
  const [pickerOpen, setPickerOpen] = React.useState(false)

  const addedIds = React.useMemo(
    () => new Set(lines.map((l) => l.ingredientId)),
    [lines]
  )

  const unitLabel = (id: string): string => {
    const u = catalog.find((i) => i.id === id)?.unit ?? "g"
    if (u === "piece") return "pcs"
    if (u === "l" || u === "ml") return "ml"
    return "g"
  }

  const addIngredient = (id: string) => {
    if (addedIds.has(id)) return
    onChange([...lines, { ingredientId: id, grams: 100 }])
  }
  const updateLine = (i: number, patch: Partial<MealIngredientLine>) => {
    const next = [...lines]
    next[i] = { ...next[i]!, ...patch }
    onChange(next)
  }
  const removeLine = (i: number) => {
    onChange(lines.filter((_, idx) => idx !== i))
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label>Ingredients</Label>
        <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={catalog.length === 0}
            >
              <Plus className="size-3" data-icon="inline-start" />
              Add ingredient
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-0" align="end">
            <Command>
              <CommandInput placeholder="Search ingredients…" />
              <CommandList>
                <CommandEmpty>No ingredient found.</CommandEmpty>
                <CommandGroup>
                  {catalog.map((ing) => {
                    const added = addedIds.has(ing.id)
                    return (
                      <CommandItem
                        key={ing.id}
                        value={`${ing.name} ${ing.category ?? ""}`}
                        disabled={added}
                        onSelect={() => {
                          if (added) return
                          addIngredient(ing.id)
                          // keep the popover open so the owner can add
                          // several in a row
                        }}
                      >
                        <span className="flex flex-1 items-center gap-2 truncate">
                          <span className="truncate">{ing.name}</span>
                          {ing.category ? (
                            <span className="text-muted-foreground text-[10px] tracking-wider uppercase">
                              {ing.category}
                            </span>
                          ) : null}
                        </span>
                        {added ? (
                          <Check className="text-muted-foreground size-3.5" />
                        ) : (
                          <span className="text-muted-foreground text-[10px] tracking-wider uppercase">
                            per {ing.unit}
                          </span>
                        )}
                      </CommandItem>
                    )
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {catalog.length === 0 ? (
        <p className="text-muted-foreground border-border/60 rounded-lg border border-dashed px-3 py-2 text-xs">
          No catalog yet — add suppliers and ingredients on the Suppliers page
          first.
        </p>
      ) : lines.length === 0 ? (
        <p className="text-muted-foreground border-border/60 rounded-lg border border-dashed px-3 py-2 text-xs">
          No structured ingredients. Use “Add ingredient” to pick from the
          catalog, or fall back to free-text notes below.
        </p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {lines.map((line, i) => {
            const ing = catalog.find((c) => c.id === line.ingredientId)
            return (
              <li
                key={`${line.ingredientId}-${i}`}
                className={cn(
                  "border-border/60 grid grid-cols-[1fr_96px_24px] items-center gap-2 rounded-lg border px-2.5 py-1.5",
                  !ing && "border-amber-500/40 bg-amber-500/5"
                )}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium">
                    {ing ? ing.name : line.ingredientId}
                  </span>
                  {ing?.category ? (
                    <span className="text-muted-foreground text-[10px] tracking-wider uppercase">
                      {ing.category}
                    </span>
                  ) : !ing ? (
                    <span className="text-amber-700 dark:text-amber-300 text-[10px] tracking-wider uppercase">
                      missing from catalog
                    </span>
                  ) : null}
                </span>
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={Number.isFinite(line.grams) ? line.grams : 0}
                    onChange={(e) => {
                      const n = parseInt(e.target.value, 10)
                      updateLine(i, { grams: Number.isFinite(n) ? n : 0 })
                    }}
                    className="h-7 text-right text-sm tabular-nums"
                  />
                  <span className="text-muted-foreground w-7 text-xs">
                    {unitLabel(line.ingredientId)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeLine(i)}
                  aria-label="Remove ingredient"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  )
}

function NumberField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10)
          onChange(Number.isFinite(n) ? n : 0)
        }}
        className="tabular-nums"
      />
    </div>
  )
}
