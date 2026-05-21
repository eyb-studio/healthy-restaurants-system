"use client"

import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { formatPrice } from "@/lib/format"
import type { Customer, Order, Tenant } from "@/lib/tenants/types"

export function OrdersTab({
  tenant,
  customer,
}: {
  tenant: Tenant
  customer: Customer
}) {
  const orders = tenant.mock.orders
    .filter((o) => o.customerId === customer.id)
    .sort(
      (a, b) =>
        Date.parse(b.deliveryDate) - Date.parse(a.deliveryDate)
    )

  if (orders.length === 0) {
    return (
      <section
        className={cn(
          cardVariants({ variant: "default" }),
          "flex flex-col items-start gap-3 p-6"
        )}
      >
        <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
          Order history
        </p>
        <p className="text-foreground">No orders yet.</p>
      </section>
    )
  }

  return (
    <section
      className={cn(cardVariants({ variant: "default" }), "flex flex-col")}
    >
      <div className="border-border/60 flex items-center justify-between gap-3 border-b px-5 py-4">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
          Order history
        </p>
        <span className="text-muted-foreground text-xs tabular-nums">
          {orders.length} order{orders.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="text-muted-foreground border-border/60 hidden grid-cols-[1.2fr_1.6fr_0.9fr_0.9fr_1fr] gap-3 border-b px-5 py-2 text-[10px] font-medium tracking-wider uppercase md:grid">
        <span>Delivery</span>
        <span>Package</span>
        <span>Type</span>
        <span className="text-right">Total</span>
        <span>Status</span>
      </div>

      <ul className="divide-border/60 flex flex-col divide-y">
        {orders.map((order) => {
          const pkg = tenant.packages.find((p) => p.id === order.packageId)
          return (
            <li
              key={order.id}
              className="grid grid-cols-1 gap-1 px-5 py-3 md:grid-cols-[1.2fr_1.6fr_0.9fr_0.9fr_1fr] md:items-center md:gap-3"
            >
              <div className="flex min-w-0 flex-col">
                <span className="text-sm font-medium tracking-tight">
                  {formatLongDate(order.deliveryDate, tenant.locale)}
                </span>
                <span className="text-muted-foreground text-xs">
                  Ordered {formatShortDate(order.createdAt, tenant.locale)}
                </span>
              </div>
              <span className="text-muted-foreground truncate text-xs md:text-sm">
                {pkg?.name ?? order.packageId}
              </span>
              <span className="text-muted-foreground text-xs capitalize md:text-sm">
                {order.type === "recurring" ? "Subscription" : "One-time"}
              </span>
              <span className="text-foreground tabular-nums md:text-right">
                {formatPrice(order.total, tenant)}
              </span>
              <span>
                <OrderStatus status={order.status} />
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function OrderStatus({ status }: { status: Order["status"] }) {
  if (status === "upcoming") {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase"
        style={{
          background:
            "color-mix(in oklch, var(--brand-secondary, #FBBF24) 25%, transparent)",
          color: "var(--foreground)",
        }}
      >
        <span
          aria-hidden
          className="size-1.5 rounded-full"
          style={{ background: "var(--brand-secondary, #FBBF24)" }}
        />
        Upcoming
      </span>
    )
  }
  if (status === "delivered") {
    return (
      <span className="bg-muted text-muted-foreground inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase">
        <span
          aria-hidden
          className="bg-muted-foreground/60 size-1.5 rounded-full"
        />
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

function formatLongDate(iso: string, locale: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

function formatShortDate(iso: string, locale: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
  })
}
