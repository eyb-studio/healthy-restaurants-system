"use client"

import * as React from "react"
import Image from "next/image"
import { AlertTriangle, ChevronDown, RefreshCcw } from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { SLOT_LABEL } from "@/components/order/utils"
import type { MealSlot } from "@/lib/tenants/types"

import type { PrepItem } from "./utils"

export function PrepRow({
  item,
  marked,
}: {
  item: PrepItem
  marked: boolean
}) {
  const [open, setOpen] = React.useState(false)

  const slots = Array.from(new Set(item.customers.map((c) => c.slot)))
  const hasConflict = item.customers.some(
    (c) => c.conflictingAllergens.length > 0
  )
  const swapCount = item.customers.filter((c) => c.swappedFrom).length

  return (
    <li
      className={cn(
        cardVariants({ variant: "default" }),
        "overflow-hidden transition-colors",
        marked && "border-emerald-500/30 bg-emerald-500/5"
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="hover:bg-muted/30 flex w-full items-center gap-4 p-4 text-left transition-colors"
      >
        <span className="bg-muted relative size-14 shrink-0 overflow-hidden rounded-lg">
          <Image
            src={item.meal.imageUrl}
            alt=""
            fill
            sizes="56px"
            className={cn("object-cover", marked && "opacity-50")}
          />
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <p
              className={cn(
                "text-base font-medium tracking-tight",
                marked && "opacity-60 line-through"
              )}
            >
              {item.meal.name}
            </p>
            {hasConflict ? (
              <AlertTriangle
                className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400"
                aria-label="Allergen conflict"
              />
            ) : null}
            {swapCount > 0 ? (
              <span className="text-muted-foreground inline-flex items-center gap-1 text-[10px] font-medium tracking-wider uppercase">
                <RefreshCcw className="size-2.5" />
                {swapCount} sub{swapCount === 1 ? "" : "s"}
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {slots.map((slot) => (
              <SlotChip key={slot} slot={slot} />
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="text-foreground text-2xl font-medium tabular-nums md:text-3xl">
            ×{item.quantity}
          </span>
          <ChevronDown
            className={cn(
              "text-muted-foreground size-4 transition-transform",
              open && "rotate-180"
            )}
          />
        </div>
      </button>

      {open ? (
        <div className="border-border/60 border-t px-4 py-3">
          <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 pb-3 text-xs">
            <span className="tabular-nums">{item.meal.kcal} kcal</span>
            <span>·</span>
            <span className="tabular-nums">{item.meal.protein}g protein</span>
            {item.meal.allergens.length > 0 ? (
              <>
                <span>·</span>
                <span className="capitalize">
                  contains {item.meal.allergens.join(", ")}
                </span>
              </>
            ) : null}
          </div>

          <ul className="flex flex-col gap-2">
            {item.customers.map((pc, i) => (
              <li
                key={`${pc.customer.id}-${pc.slot}-${i}`}
                className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm"
              >
                <span className="font-medium">{pc.customer.name}</span>
                <span className="text-muted-foreground text-xs tracking-wider uppercase">
                  {SLOT_LABEL[pc.slot]}
                </span>
                {pc.swappedFrom ? (
                  <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                    <RefreshCcw className="size-3" />
                    swapped from {pc.swappedFrom.name}
                  </span>
                ) : null}
                {pc.customer.allergens.length > 0 ? (
                  <span className="ms-auto flex flex-wrap items-center gap-1">
                    {pc.customer.allergens.map((a) => {
                      const conflict = pc.conflictingAllergens.includes(a)
                      return (
                        <Badge
                          key={a}
                          variant="muted"
                          className={cn(
                            "text-[10px] capitalize",
                            conflict &&
                              "bg-red-500/15 text-red-700 dark:text-red-300"
                          )}
                        >
                          no {a}
                        </Badge>
                      )
                    })}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>

          {item.meal.ingredients.length > 0 ? (
            <div className="border-border/60 mt-3 border-t pt-3">
              <p className="text-muted-foreground text-[10px] tracking-wider uppercase">
                Ingredients
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                {item.meal.ingredients.join(" · ")}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  )
}

function SlotChip({ slot }: { slot: MealSlot }) {
  return (
    <span className="bg-muted text-muted-foreground inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase">
      {SLOT_LABEL[slot]}
    </span>
  )
}
