"use client"

import { CreditCard, Download, RotateCcw } from "lucide-react"

import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { DisabledAction } from "@/components/owner/disabled-action"
import { formatPrice } from "@/lib/format"
import type { Customer, Package, Tenant } from "@/lib/tenants/types"

type InvoiceStatus = "paid" | "scheduled" | "refunded" | "void"

type Invoice = {
  id: string
  date: string
  amount: number
  status: InvoiceStatus
  packageName: string
}

export function BillingTab({
  tenant,
  customer,
  pkg,
}: {
  tenant: Tenant
  customer: Customer
  pkg: Package
}) {
  const invoices = buildInvoices(tenant, customer)

  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <InvoicesCard tenant={tenant} invoices={invoices} />

      <div className="flex flex-col gap-4">
        <PaymentMethodCard />
        <UpcomingChargeCard tenant={tenant} customer={customer} pkg={pkg} />
      </div>
    </div>
  )
}

function InvoicesCard({
  tenant,
  invoices,
}: {
  tenant: Tenant
  invoices: Invoice[]
}) {
  return (
    <section
      className={cn(cardVariants({ variant: "default" }), "flex flex-col")}
    >
      <div className="border-border/60 flex items-center justify-between gap-3 border-b px-5 py-4">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
          Invoices
        </p>
        <DisabledAction variant="outline" size="xs">
          <Download className="size-3" data-icon="inline-start" />
          Export CSV
        </DisabledAction>
      </div>

      {invoices.length === 0 ? (
        <p className="text-muted-foreground p-5 text-sm">No invoices yet.</p>
      ) : (
        <ul className="divide-border/60 flex flex-col divide-y">
          {invoices.map((inv) => (
            <li
              key={inv.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3"
            >
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-foreground font-mono text-xs tracking-tight">
                  {inv.id}
                </span>
                <span className="text-muted-foreground truncate text-xs">
                  {inv.packageName} · {formatLongDate(inv.date, tenant.locale)}
                </span>
              </div>
              <span className="text-foreground tabular-nums">
                {formatPrice(inv.amount, tenant)}
              </span>
              <InvoiceStatusPill status={inv.status} />
              <div className="flex items-center gap-1">
                <DisabledAction variant="ghost" size="xs">
                  <Download className="size-3" data-icon="inline-start" />
                  PDF
                </DisabledAction>
                {inv.status === "paid" ? (
                  <DisabledAction variant="ghost" size="xs">
                    <RotateCcw className="size-3" data-icon="inline-start" />
                    Refund
                  </DisabledAction>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function PaymentMethodCard() {
  return (
    <section
      className={cn(
        cardVariants({ variant: "default" }),
        "flex flex-col gap-4 p-5"
      )}
    >
      <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
        Payment method
      </p>
      <div className="border-border/70 bg-muted/30 flex items-center gap-3 rounded-xl border p-3">
        <span className="bg-foreground text-background inline-flex size-9 shrink-0 items-center justify-center rounded-lg">
          <CreditCard className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium tracking-tight">
            Visa ending in 4242
          </p>
          <p className="text-muted-foreground text-xs">Expires 04 / 28</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <DisabledAction variant="outline" size="xs">
          Update card
        </DisabledAction>
        <DisabledAction variant="ghost" size="xs">
          Remove
        </DisabledAction>
      </div>
    </section>
  )
}

function UpcomingChargeCard({
  tenant,
  customer,
  pkg,
}: {
  tenant: Tenant
  customer: Customer
  pkg: Package
}) {
  if (customer.status !== "active") {
    return (
      <section
        className={cn(
          cardVariants({ variant: "default" }),
          "flex flex-col gap-2 p-5"
        )}
      >
        <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
          Upcoming charge
        </p>
        <p className="text-muted-foreground text-sm">
          {customer.status === "paused"
            ? "Paused — no upcoming charge."
            : "Subscription ended."}
        </p>
      </section>
    )
  }

  const next = new Date()
  next.setDate(next.getDate() + pkg.durationDays)

  return (
    <section
      className={cn(
        cardVariants({ variant: "default" }),
        "flex flex-col gap-2 p-5"
      )}
    >
      <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
        Upcoming charge
      </p>
      <p className="text-2xl font-medium tracking-tight tabular-nums">
        {formatPrice(pkg.priceSubscription, tenant)}
      </p>
      <p className="text-muted-foreground text-sm">
        Renews on{" "}
        <span className="text-foreground font-medium">
          {next.toLocaleDateString(tenant.locale, {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
      </p>
    </section>
  )
}

function InvoiceStatusPill({ status }: { status: InvoiceStatus }) {
  const meta =
    status === "paid"
      ? {
          label: "Paid",
          cls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
        }
      : status === "scheduled"
        ? {
            label: "Scheduled",
            cls: "bg-muted text-muted-foreground",
          }
        : status === "refunded"
          ? {
              label: "Refunded",
              cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
            }
          : {
              label: "Void",
              cls: "bg-red-500/15 text-red-700 dark:text-red-300",
            }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase",
        meta.cls
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  )
}

function buildInvoices(tenant: Tenant, customer: Customer): Invoice[] {
  return tenant.mock.orders
    .filter((o) => o.customerId === customer.id)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .map((order) => {
      const pkg = tenant.packages.find((p) => p.id === order.packageId)
      const status: InvoiceStatus =
        order.status === "delivered"
          ? "paid"
          : order.status === "upcoming"
            ? "scheduled"
            : "void"
      return {
        id: `INV-${order.id.replace(/^o-/, "")}`,
        date: order.createdAt,
        amount: order.total,
        status,
        packageName: pkg?.name ?? order.packageId,
      }
    })
}

function formatLongDate(iso: string, locale: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}
