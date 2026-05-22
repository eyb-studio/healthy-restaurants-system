"use client"

import * as React from "react"
import Image from "next/image"
import { Pencil, Plus, RotateCcw, Search, Utensils, X } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"

import {
  useTenant,
  useTenantContentEditor,
} from "@/components/tenant-provider"
import { MealEditDialog } from "@/components/owner/meal-edit-dialog"
import type { Allergen, MealItem } from "@/lib/tenants/types"

type DialogMode =
  | { kind: "edit"; meal: MealItem }
  | { kind: "create" }
  | null

export function MenuManager() {
  const tenant = useTenant()
  const { setMenu, resetContent, hasContentOverrides } =
    useTenantContentEditor()
  const [mode, setMode] = React.useState<DialogMode>(null)
  const [query, setQuery] = React.useState("")
  const [excluded, setExcluded] = React.useState<Set<Allergen>>(new Set())

  function handleSave(meal: MealItem) {
    const existing = tenant.menu.findIndex((m) => m.id === meal.id)
    if (existing >= 0) {
      const next = [...tenant.menu]
      next[existing] = meal
      setMenu(next)
    } else {
      setMenu([...tenant.menu, meal])
    }
  }

  function handleDelete(id: string) {
    setMenu(tenant.menu.filter((m) => m.id !== id))
  }

  const presentAllergens = React.useMemo(() => {
    const set = new Set<Allergen>()
    for (const meal of tenant.menu) {
      for (const a of meal.allergens) set.add(a)
    }
    return Array.from(set).sort()
  }, [tenant.menu])

  const filteredMeals = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return tenant.menu.filter((meal) => {
      for (const a of excluded) {
        if (meal.allergens.includes(a)) return false
      }
      if (!q) return true
      if (meal.name.toLowerCase().includes(q)) return true
      if (
        meal.ingredients.some((line) => {
          const ing = tenant.ingredients.find(
            (i) => i.id === line.ingredientId
          )
          return ing?.name.toLowerCase().includes(q)
        })
      )
        return true
      if (meal.ingredientNotes?.toLowerCase().includes(q)) return true
      return false
    })
  }, [tenant.menu, tenant.ingredients, query, excluded])

  function toggleAllergen(a: Allergen) {
    setExcluded((prev) => {
      const next = new Set(prev)
      if (next.has(a)) next.delete(a)
      else next.add(a)
      return next
    })
  }

  const filtersActive = query.trim() !== "" || excluded.size > 0

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          {tenant.menu.length} meals · customers can swap between these in Step
          2 of the order.
        </p>
        <div className="flex items-center gap-2">
          {hasContentOverrides ? (
            <Button variant="ghost" size="sm" onClick={resetContent}>
              <RotateCcw className="size-3.5" data-icon="inline-start" />
              Reset
            </Button>
          ) : null}
          <Button size="sm" onClick={() => setMode({ kind: "create" })}>
            <Plus className="size-3.5" data-icon="inline-start" />
            Add meal
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search meals by name or ingredient…"
            className="h-9 pl-9 pr-9 text-sm"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 transition-colors"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        {presentAllergens.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-muted-foreground me-1 text-xs">
              Hide containing:
            </span>
            {presentAllergens.map((a) => {
              const active = excluded.has(a)
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAllergen(a)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs capitalize transition-colors",
                    active
                      ? "bg-foreground text-background font-medium"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {a}
                </button>
              )
            })}
            {filtersActive ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("")
                  setExcluded(new Set())
                }}
                className="text-muted-foreground hover:text-foreground ms-auto text-xs underline-offset-2 hover:underline"
              >
                Clear
              </button>
            ) : null}
          </div>
        ) : null}
        {filtersActive ? (
          <p className="text-muted-foreground text-xs tabular-nums">
            {filteredMeals.length} of {tenant.menu.length} meals
          </p>
        ) : null}
      </div>

      {tenant.menu.length === 0 ? (
        <EmptyState onAdd={() => setMode({ kind: "create" })} />
      ) : filteredMeals.length === 0 ? (
        <div
          className={cn(
            cardVariants({ variant: "default" }),
            "text-muted-foreground flex flex-col items-center gap-2 p-10 text-center text-sm"
          )}
        >
          <p>No meals match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("")
              setExcluded(new Set())
            }}
            className="text-foreground text-xs underline-offset-2 hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMeals.map((meal) => (
            <li
              key={meal.id}
              className={cn(
                cardVariants({ variant: "interactive" }),
                "flex flex-col overflow-hidden"
              )}
            >
              <button
                type="button"
                onClick={() => setMode({ kind: "edit", meal })}
                className="group flex w-full flex-col gap-3 p-3 text-left"
              >
                <div className="bg-muted relative aspect-[4/3] w-full overflow-hidden rounded-lg">
                  {meal.imageUrl ? (
                    <Image
                      src={meal.imageUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center">
                      <Utensils className="text-muted-foreground size-6" />
                    </div>
                  )}
                  <span className="bg-background/85 absolute top-2 right-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium opacity-0 transition-opacity group-hover:opacity-100">
                    <Pencil className="size-2.5" />
                    Edit
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium tracking-tight">
                    {meal.name}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {meal.kcal} kcal · {meal.protein}g protein ·{" "}
                    {meal.carbs}g carbs · {meal.fat}g fat
                  </p>
                  {meal.allergens.length > 0 ? (
                    <p className="text-muted-foreground text-[10px] tracking-wide uppercase">
                      Contains: {meal.allergens.join(", ")}
                    </p>
                  ) : null}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <MealEditDialog
        open={mode !== null}
        onOpenChange={(open) => {
          if (!open) setMode(null)
        }}
        mode={mode}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  )
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div
      className={cn(
        cardVariants({ variant: "default" }),
        "flex flex-col items-center gap-3 p-12 text-center"
      )}
    >
      <Utensils className="text-muted-foreground size-6" />
      <p className="text-sm font-medium">No meals yet</p>
      <p className="text-muted-foreground max-w-sm text-xs">
        Add your first meal so customers have something to pick.
      </p>
      <Button size="sm" onClick={onAdd}>
        <Plus className="size-3.5" data-icon="inline-start" />
        Add meal
      </Button>
    </div>
  )
}
