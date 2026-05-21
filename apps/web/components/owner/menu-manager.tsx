"use client"

import * as React from "react"
import Image from "next/image"
import { Pencil, Plus, RotateCcw, Utensils } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import {
  useTenant,
  useTenantContentEditor,
} from "@/components/tenant-provider"
import { MealEditDialog } from "@/components/owner/meal-edit-dialog"
import type { MealItem } from "@/lib/tenants/types"

type DialogMode =
  | { kind: "edit"; meal: MealItem }
  | { kind: "create" }
  | null

export function MenuManager() {
  const tenant = useTenant()
  const { setMenu, resetContent, hasContentOverrides } =
    useTenantContentEditor()
  const [mode, setMode] = React.useState<DialogMode>(null)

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

      {tenant.menu.length === 0 ? (
        <EmptyState onAdd={() => setMode({ kind: "create" })} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tenant.menu.map((meal) => (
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
