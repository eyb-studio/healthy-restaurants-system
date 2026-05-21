import Image from "next/image"
import { RefreshCcw } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

import { SLOT_LABEL } from "@/components/order/utils"
import type { Tenant } from "@/lib/tenants/types"

import type { Label } from "./utils"

export function LabelCard({
  label,
  tenant,
}: {
  label: Label
  tenant: Tenant
}) {
  return (
    <div className="border-border bg-card break-inside-avoid overflow-hidden rounded-2xl border print:rounded-lg print:shadow-none">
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
          Day {label.day} · {SLOT_LABEL[label.slot]}
        </span>
      </div>

      <div className="flex flex-col gap-3 px-4 py-3">
        <div className="flex flex-col gap-0.5">
          <p className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
            Prepared for
          </p>
          <p className="text-lg font-semibold tracking-tight">
            {label.customer.name}
          </p>
        </div>

        <div className="flex flex-col gap-0.5">
          <p className="text-base font-medium tracking-tight">
            {label.meal.name}
          </p>
          {label.swappedFrom ? (
            <p className="text-muted-foreground inline-flex items-center gap-1 text-[10px]">
              <RefreshCcw className="size-2.5" />
              Substituted from {label.swappedFrom.name}
            </p>
          ) : null}
        </div>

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
