"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  AlertTriangle,
  Check,
  ChevronDown,
  MessageSquareText,
  Printer,
  RefreshCcw,
} from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { useTenant } from "@/components/tenant-provider"
import { formatPrice } from "@/lib/format"
import { formatMealIngredients, mealCost } from "@/lib/ingredients"
import { getSlotLabel } from "@/lib/slots"

import type { PrepItem } from "./utils"

export function PrepRow({
  item,
  marked,
  readOnly = false,
  onToggleMark,
  printHref,
}: {
  item: PrepItem
  marked: boolean
  readOnly?: boolean
  onToggleMark?: () => void
  printHref?: string
}) {
  const tenant = useTenant()
  const [open, setOpen] = React.useState(false)
  const ingredientsLine = formatMealIngredients(item.meal, tenant.ingredients)
  const unitCost = mealCost(item.meal, tenant.ingredients)
  const totalCost = unitCost * item.quantity

  const slotLabels = Array.from(
    new Set(
      item.customers.map((c) => getSlotLabel(c.slotIndex, c.totalSlots))
    )
  )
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
            {slotLabels.map((label) => (
              <SlotChip key={label} label={label} />
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="text-foreground text-2xl font-medium tabular-nums md:text-3xl">
            ×{item.quantity}
          </span>
          {printHref ? (
            <Button
              asChild
              size="icon"
              variant="ghost"
              aria-label={`Print ${item.quantity} ${item.meal.name} labels`}
              title={`Print ${item.quantity} labels`}
              onClick={(e) => e.stopPropagation()}
            >
              <Link href={printHref}>
                <Printer className="size-4" />
              </Link>
            </Button>
          ) : null}
          {onToggleMark ? (
            <Button
              size="icon"
              variant={marked ? "default" : "outline"}
              aria-pressed={marked}
              aria-label={marked ? "Mark as not prepared" : "Mark as prepared"}
              title={marked ? "Mark as not prepared" : "Mark as prepared"}
              disabled={readOnly}
              onClick={(e) => {
                e.stopPropagation()
                onToggleMark()
              }}
            >
              <Check className="size-4" />
            </Button>
          ) : null}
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
            {unitCost > 0 ? (
              <>
                <span>·</span>
                <span className="tabular-nums">
                  COGS {formatPrice(unitCost, tenant)}
                  {item.quantity > 1 ? (
                    <span className="text-muted-foreground/70">
                      {" "}
                      (×{item.quantity} = {formatPrice(totalCost, tenant)})
                    </span>
                  ) : null}
                </span>
              </>
            ) : null}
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
                className="flex flex-col gap-1 text-sm"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-medium">{pc.customer.name}</span>
                  <span className="text-muted-foreground text-xs tracking-wider uppercase">
                    {getSlotLabel(pc.slotIndex, pc.totalSlots)}
                  </span>
                  {pc.customer.allergens.length > 0 ? (
                    <span className="ms-auto flex flex-wrap items-center gap-1">
                      {pc.customer.allergens.map((a) => {
                        const conflict =
                          pc.conflictingAllergens.includes(a)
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
                </div>
                {pc.note ? (
                  <p className="border-foreground/15 bg-muted/40 text-muted-foreground inline-flex items-start gap-1.5 rounded-md border-l-2 px-2 py-1 text-xs">
                    <MessageSquareText className="text-foreground/70 mt-0.5 size-3 shrink-0" />
                    <span className="text-foreground/90">{pc.note}</span>
                  </p>
                ) : null}
              </li>
            ))}
          </ul>

          {ingredientsLine ? (
            <div className="border-border/60 mt-3 border-t pt-3">
              <p className="text-muted-foreground text-[10px] tracking-wider uppercase">
                Ingredients
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                {ingredientsLine}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  )
}

function SlotChip({ label }: { label: string }) {
  return (
    <span className="bg-muted text-muted-foreground inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase">
      {label}
    </span>
  )
}
