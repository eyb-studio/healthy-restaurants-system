import Image from "next/image"
import { CalendarDays, MessageSquareText, RefreshCcw } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

import { getSlotLabel } from "@/lib/slots"
import type { Tenant } from "@/lib/tenants/types"

import type { Label, LabelDisplayMode } from "./utils"

export function LabelCard({
  label,
  tenant,
  effectiveDisplayMode,
}: {
  label: Label
  tenant: Tenant
  /** Resolved mode after applying any per-customer override or top-level force. Falls back to label.displayMode. */
  effectiveDisplayMode?: LabelDisplayMode
}) {
  const mode = effectiveDisplayMode ?? label.displayMode
  const headline =
    mode === "id" ? label.customer.id : label.customer.name
  const subline = mode === "id" ? "Customer ID" : "Prepared for"
  const deliveryDate = new Date(label.deliveryDate)
  return (
    <div className="border-border bg-card label-card break-inside-avoid overflow-hidden rounded-2xl border print:rounded-lg print:shadow-none">
      <div
        className="flex items-center gap-2 px-4 py-2"
        style={{
          background: tenant.brand.accentColor,
          color: tenant.brand.accentForeground,
        }}
      >
        {tenant.brand.logoUrl ? (
          <span className="relative size-6 shrink-0 overflow-hidden rounded-full bg-white/10">
            <Image
              src={tenant.brand.logoUrl}
              alt=""
              fill
              sizes="24px"
              className="object-cover"
            />
          </span>
        ) : null}
        <span className="text-sm font-semibold tracking-tight">
          {tenant.brand.name}
        </span>
        <span className="ms-auto text-[10px] font-medium tracking-wider uppercase opacity-80">
          Day {label.day} · {getSlotLabel(label.slotIndex, label.totalSlots)}
        </span>
      </div>

      <div className="flex flex-col gap-3 px-4 py-3">
        <div className="flex flex-col gap-0.5">
          <p className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
            {subline}
          </p>
          <p
            className={cn(
              "text-lg font-semibold tracking-tight",
              mode === "id" && "font-mono uppercase tracking-wider"
            )}
          >
            {headline}
          </p>
        </div>

        <div className="flex flex-col gap-0.5">
          <p className="text-base font-medium tracking-tight">
            {label.meal.name}
          </p>
          {label.swappedFrom ? (
            <p className="text-muted-foreground inline-flex items-center gap-1 text-[10px] print:hidden">
              <RefreshCcw className="size-2.5" />
              Substituted from {label.swappedFrom.name}
            </p>
          ) : null}
        </div>

        {label.note ? (
          <p className="border-foreground/20 bg-muted/40 inline-flex items-start gap-1.5 rounded-md border-l-2 px-2 py-1 text-[11px]">
            <MessageSquareText className="text-foreground/70 mt-0.5 size-3 shrink-0" />
            <span className="text-foreground/90">{label.note}</span>
          </p>
        ) : null}

        <div className="border-border/60 grid grid-cols-4 gap-1.5 border-t pt-3">
          <MacroCell value={label.meal.kcal} unit="kcal" name="Calories" />
          <MacroCell value={label.meal.protein} unit="g" name="Protein" />
          <MacroCell value={label.meal.carbs} unit="g" name="Carbs" />
          <MacroCell value={label.meal.fat} unit="g" name="Fat" />
        </div>

        {label.customer.allergens.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1">
            {label.customer.allergens.map((a) => {
              const conflict = label.conflictingAllergens.includes(a)
              return (
                <span
                  key={a}
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[9px] font-medium tracking-wider uppercase",
                    conflict
                      ? "bg-red-500/15 text-red-700 dark:text-red-300"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  no {a}
                </span>
              )
            })}
          </div>
        ) : null}
      </div>

      <div className="border-border/60 bg-muted/30 text-muted-foreground flex items-center justify-between gap-3 border-t px-4 py-1.5 text-[10px]">
        <span className="inline-flex items-center gap-1 tabular-nums">
          <CalendarDays className="size-2.5" />
          {deliveryDate.toLocaleDateString(tenant.locale, {
            weekday: "short",
            day: "numeric",
            month: "short",
          })}
        </span>
        <span className="truncate capitalize">
          {label.meal.allergens.length > 0
            ? `Contains ${label.meal.allergens.join(", ")}`
            : "Allergen-free"}
        </span>
        {tenant.contact?.phone ? (
          <span className="shrink-0 tabular-nums">
            {tenant.contact.phone}
          </span>
        ) : null}
      </div>
    </div>
  )
}

function MacroCell({
  value,
  unit,
  name,
}: {
  value: number
  unit: string
  name: string
}) {
  return (
    <div className="flex flex-col items-start gap-0.5">
      <p className="text-foreground tabular-nums tracking-tight">
        <span className="text-base font-semibold">{value}</span>
        <span className="text-muted-foreground ml-0.5 text-[10px] font-normal">
          {unit}
        </span>
      </p>
      <p className="text-muted-foreground text-[9px] tracking-wider uppercase">
        {name}
      </p>
    </div>
  )
}
