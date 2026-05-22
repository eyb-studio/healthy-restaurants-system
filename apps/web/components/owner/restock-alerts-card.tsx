import Link from "next/link"
import { AlertTriangle, ArrowRight, Package2 } from "lucide-react"

import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { formatPrice } from "@/lib/format"
import { buildRestockReport, formatQty, lowStockIngredients } from "@/lib/restock"
import type { Tenant } from "@/lib/tenants/types"

export function RestockAlertsCard({ tenant }: { tenant: Tenant }) {
  const lowStock = lowStockIngredients(tenant.ingredients)
  const report = buildRestockReport(tenant.ingredients, tenant.suppliers, {
    kind: "low-stock",
  })
  const totalCost = report.reduce((sum, s) => sum + s.total, 0)
  const supplierCount = report.length

  const href = `/${tenant.id}/suppliers/restock`

  if (lowStock.length === 0) {
    return (
      <div
        className={cn(
          cardVariants({ variant: "default" }),
          "flex min-w-0 flex-col gap-3 p-5"
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
            Stock
          </p>
          <Package2 className="text-muted-foreground size-4" />
        </div>
        <p className="text-sm font-medium tracking-tight">
          Everything above reorder point.
        </p>
        <p className="text-muted-foreground text-xs">
          {tenant.ingredients.length} ingredients tracked. Next restock is
          when something dips below its threshold.
        </p>
      </div>
    )
  }

  // Top 3 by largest gap below reorder, for the preview list.
  const preview = [...lowStock]
    .sort((a, b) => {
      const gapA = (a.reorderAt ?? 0) - (a.stockQty ?? 0)
      const gapB = (b.reorderAt ?? 0) - (b.stockQty ?? 0)
      return gapB - gapA
    })
    .slice(0, 3)

  return (
    <div
      className={cn(
        cardVariants({ variant: "default" }),
        "flex min-w-0 flex-col gap-3 p-5",
        "border-amber-500/30 bg-amber-500/[0.04]"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.18em] uppercase text-amber-700 dark:text-amber-300">
          <AlertTriangle className="size-3.5" />
          Restock alerts
        </p>
        <span className="text-foreground text-base font-medium tabular-nums">
          {lowStock.length}
        </span>
      </div>

      <p className="text-sm">
        <span className="font-medium">{lowStock.length}</span>{" "}
        ingredient{lowStock.length === 1 ? "" : "s"} below reorder across{" "}
        <span className="font-medium">{supplierCount}</span>{" "}
        supplier{supplierCount === 1 ? "" : "s"} —{" "}
        <span className="tabular-nums">{formatPrice(totalCost, tenant)}</span>{" "}
        to restock.
      </p>

      <ul className="border-border/60 flex flex-col gap-1 border-t pt-2.5">
        {preview.map((ing) => (
          <li
            key={ing.id}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <span className="truncate font-medium">{ing.name}</span>
            <span className="text-muted-foreground shrink-0 tabular-nums">
              {formatQty(ing.stockQty ?? 0, ing.unit)} /{" "}
              {formatQty(ing.reorderAt ?? 0, ing.unit)}
            </span>
          </li>
        ))}
        {lowStock.length > preview.length ? (
          <li className="text-muted-foreground text-[11px]">
            + {lowStock.length - preview.length} more
          </li>
        ) : null}
      </ul>

      <Link
        href={href}
        className="hover:bg-amber-500/10 text-foreground -mx-1 -mb-1 mt-1 inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors"
      >
        View restock report
        <ArrowRight className="size-3.5" />
      </Link>
    </div>
  )
}
