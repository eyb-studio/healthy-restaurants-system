import Link from "next/link"
import { ChevronRight, PauseCircle, RotateCcw, Truck } from "lucide-react"

import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { formatPrice } from "@/lib/format"
import type { Order, Tenant } from "@/lib/tenants/types"

import { DisabledAction } from "./disabled-action"

type Row = {
  order: Order
  customerName: string
  packageName: string
}

export function OrdersTable({ tenant }: { tenant: Tenant }) {
  const rows: Row[] = tenant.mock.orders
    .map((order) => {
      const customer = tenant.mock.customers.find(
        (c) => c.id === order.customerId
      )
      const pkg = tenant.packages.find((p) => p.id === order.packageId)
      if (!customer || !pkg) return null
      return {
        order,
        customerName: customer.name,
        packageName: pkg.name,
      }
    })
    .filter((r): r is Row => Boolean(r))
    .sort(
      (a, b) =>
        Date.parse(b.order.deliveryDate) - Date.parse(a.order.deliveryDate)
    )

  return (
    <div className={cn(cardVariants({ variant: "default" }), "flex min-w-0 flex-col")}>
      <div className="border-border/60 flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
          Recent orders
        </p>
        <div className="flex items-center gap-1.5">
          <DisabledAction variant="outline" size="xs">
            <PauseCircle className="size-3" data-icon="inline-start" />
            Pause subscription
          </DisabledAction>
          <DisabledAction variant="outline" size="xs">
            <RotateCcw className="size-3" data-icon="inline-start" />
            Issue refund
          </DisabledAction>
          <DisabledAction variant="outline" size="xs">
            <Truck className="size-3" data-icon="inline-start" />
            Mark delivered
          </DisabledAction>
        </div>
      </div>

      <div className="text-muted-foreground border-border/60 hidden grid-cols-[1.6fr_1.4fr_0.9fr_0.9fr_1fr_2.2rem] gap-3 border-b px-5 py-2 text-[10px] font-medium tracking-wider uppercase md:grid">
        <span>Customer</span>
        <span>Package</span>
        <span>Type</span>
        <span className="text-right">Total</span>
        <span>Status</span>
        <span aria-hidden />
      </div>

      <ul className="divide-border/60 flex flex-col divide-y">
        {rows.map((row) => (
          <li key={row.order.id}>
            <Link
              href={`/${tenant.id}/dashboard/customers/${row.order.customerId}`}
              className="hover:bg-muted/40 grid grid-cols-1 gap-1 px-5 py-3 transition-colors md:grid-cols-[1.6fr_1.4fr_0.9fr_0.9fr_1fr_2.2rem] md:items-center md:gap-3"
            >
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium tracking-tight">
                  {row.customerName}
                </span>
                <span className="text-muted-foreground text-xs">
                  {formatShortDate(row.order.deliveryDate)}
                </span>
              </div>
              <span className="text-muted-foreground truncate text-xs md:text-sm">
                {row.packageName}
              </span>
              <span className="text-muted-foreground text-xs capitalize md:text-sm">
                {row.order.type === "recurring" ? "Subscription" : "One-time"}
              </span>
              <span className="text-foreground tabular-nums md:text-right">
                {formatPrice(row.order.total, tenant)}
              </span>
              <span>
                <StatusBadge status={row.order.status} />
              </span>
              <ChevronRight className="text-muted-foreground hidden size-4 md:block" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function StatusBadge({ status }: { status: Order["status"] }) {
  if (status === "upcoming") {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase"
        style={{
          background: "color-mix(in oklch, var(--brand-secondary, #FBBF24) 25%, transparent)",
          color: "var(--foreground)",
        }}
      >
        <span
          aria-hidden
          className="size-1.5 rounded-full"
          style={{
            background: "var(--brand-secondary, #FBBF24)",
          }}
        />
        Upcoming
      </span>
    )
  }
  if (status === "delivered") {
    return (
      <span className="bg-muted text-muted-foreground inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase">
        <span aria-hidden className="bg-muted-foreground/60 size-1.5 rounded-full" />
        Delivered
      </span>
    )
  }
  return (
    <span className="bg-destructive/10 text-destructive inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase">
      <span aria-hidden className="bg-destructive size-1.5 rounded-full" />
      Cancelled
    </span>
  )
}

function formatShortDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  })
}
