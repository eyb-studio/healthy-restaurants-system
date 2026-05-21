"use client"

import * as React from "react"
import { Boxes, Pencil, Plus, RotateCcw } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import {
  useTenant,
  useTenantContentEditor,
} from "@/components/tenant-provider"
import { PackageEditDialog } from "@/components/owner/package-edit-dialog"
import { formatPrice } from "@/lib/format"
import type { Package } from "@/lib/tenants/types"

type DialogMode =
  | { kind: "edit"; pkg: Package }
  | { kind: "create" }
  | null

export function PackageManager() {
  const tenant = useTenant()
  const { setPackages, resetContent, hasContentOverrides } =
    useTenantContentEditor()
  const [mode, setMode] = React.useState<DialogMode>(null)

  function handleSave(pkg: Package) {
    const existing = tenant.packages.findIndex((p) => p.id === pkg.id)
    if (existing >= 0) {
      const next = [...tenant.packages]
      next[existing] = pkg
      setPackages(next)
    } else {
      setPackages([...tenant.packages, pkg])
    }
  }

  function handleDelete(id: string) {
    setPackages(tenant.packages.filter((p) => p.id !== id))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          {tenant.packages.length} packages · customers pick one in Step 1 of
          the order.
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
            Add package
          </Button>
        </div>
      </div>

      {tenant.packages.length === 0 ? (
        <EmptyState onAdd={() => setMode({ kind: "create" })} />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {tenant.packages.map((pkg) => {
            const perMeal = pkg.totalMeals
              ? Math.round(pkg.priceSubscription / pkg.totalMeals)
              : 0
            return (
              <li
                key={pkg.id}
                className={cn(
                  cardVariants({ variant: "interactive" }),
                  "flex flex-col"
                )}
              >
                <button
                  type="button"
                  onClick={() => setMode({ kind: "edit", pkg })}
                  className="group flex w-full flex-col gap-4 p-5 text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-medium tracking-tight">
                        {pkg.name}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {pkg.durationDays} days · {pkg.mealsPerDay} meals
                        {pkg.includesSnack ? " + snack" : ""} ·{" "}
                        {pkg.totalMeals} total
                      </p>
                    </div>
                    <span className="text-muted-foreground inline-flex items-center gap-1 text-[10px] font-medium opacity-0 transition-opacity group-hover:opacity-100">
                      <Pencil className="size-2.5" />
                      Edit
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-medium tracking-tight tabular-nums">
                      {formatPrice(pkg.priceSubscription, tenant)}
                    </span>
                    {perMeal > 0 ? (
                      <span className="text-muted-foreground text-xs">
                        ≈ {formatPrice(perMeal, tenant)} / meal
                      </span>
                    ) : null}
                  </div>

                  <div className="border-border/60 flex items-center justify-between border-t pt-3 text-xs">
                    <span className="text-muted-foreground">
                      One-time {formatPrice(pkg.priceOneTime, tenant)}
                    </span>
                    {pkg.badge ? (
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase"
                        style={{
                          background:
                            "var(--brand-secondary, var(--brand-accent))",
                          color: "#0F0F0F",
                        }}
                      >
                        {pkg.badge}
                      </span>
                    ) : null}
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <PackageEditDialog
        open={mode !== null}
        onOpenChange={(open) => {
          if (!open) setMode(null)
        }}
        mode={mode}
        menu={tenant.menu}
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
      <Boxes className="text-muted-foreground size-6" />
      <p className="text-sm font-medium">No packages yet</p>
      <p className="text-muted-foreground max-w-sm text-xs">
        Add your first package so customers have something to order.
      </p>
      <Button size="sm" onClick={onAdd}>
        <Plus className="size-3.5" data-icon="inline-start" />
        Add package
      </Button>
    </div>
  )
}
