"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, ChevronRight, Search, X } from "lucide-react"

import { cardVariants } from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"

import { formatPrice } from "@/lib/format"
import type { Order, Tenant } from "@/lib/tenants/types"

type Row = {
  order: Order
  customerName: string
  packageName: string
}

type StatusFilter = "all" | Order["status"]
type TypeFilter = "all" | Order["type"]

const STATUS_OPTIONS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
]

const TYPE_OPTIONS: { id: TypeFilter; label: string }[] = [
  { id: "all", label: "All types" },
  { id: "recurring", label: "Subscription" },
  { id: "one-time", label: "One-time" },
]

export function OrdersTable({
  tenant,
  title = "Recent orders",
  limit,
  viewAllHref,
  enableFilters = false,
}: {
  tenant: Tenant
  title?: string
  limit?: number
  viewAllHref?: string
  enableFilters?: boolean
}) {
  const allRows: Row[] = React.useMemo(() => {
    return tenant.mock.orders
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
  }, [tenant])

  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState<StatusFilter>("all")
  const [type, setType] = React.useState<TypeFilter>("all")

  const filteredRows = React.useMemo(() => {
    if (!enableFilters) return allRows
    const q = query.trim().toLowerCase()
    return allRows.filter((row) => {
      if (status !== "all" && row.order.status !== status) return false
      if (type !== "all" && row.order.type !== type) return false
      if (!q) return true
      return (
        row.customerName.toLowerCase().includes(q) ||
        row.packageName.toLowerCase().includes(q) ||
        row.order.id.toLowerCase().includes(q)
      )
    })
  }, [allRows, enableFilters, query, status, type])

  const rows = limit ? filteredRows.slice(0, limit) : filteredRows
  const hasMore = limit !== undefined && filteredRows.length > rows.length
  const filtersActive =
    enableFilters && (query.trim() !== "" || status !== "all" || type !== "all")

  return (
    <div
      className={cn(
        cardVariants({ variant: "default" }),
        "flex min-w-0 flex-col"
      )}
    >
      <div className="border-border/60 flex flex-col gap-3 border-b px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
            {title}
          </p>
          {enableFilters ? (
            <p className="text-muted-foreground text-xs tabular-nums">
              {filteredRows.length} of {allRows.length}
            </p>
          ) : null}
        </div>

        {enableFilters ? (
          <div className="flex flex-col gap-2.5">
            <div className="relative">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by customer, package, or order ID…"
                className="h-9 pl-9 pr-9 text-sm"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 transition-colors"
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <ChipGroup
                value={status}
                onChange={setStatus}
                options={STATUS_OPTIONS}
              />
              <span aria-hidden className="bg-border h-4 w-px" />
              <ChipGroup
                value={type}
                onChange={setType}
                options={TYPE_OPTIONS}
              />
              {filtersActive ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("")
                    setStatus("all")
                    setType("all")
                  }}
                  className="text-muted-foreground hover:text-foreground ms-auto text-xs underline-offset-2 hover:underline"
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <div className="text-muted-foreground border-border/60 hidden grid-cols-[1.6fr_1.4fr_0.9fr_0.9fr_1fr_2.2rem] gap-3 border-b px-5 py-2 text-[10px] font-medium tracking-wider uppercase md:grid">
        <span>Customer</span>
        <span>Package</span>
        <span>Type</span>
        <span className="text-right">Total</span>
        <span>Status</span>
        <span aria-hidden />
      </div>

      {rows.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center gap-1 px-5 py-10 text-center text-sm">
          <p>No orders match these filters.</p>
          {filtersActive ? (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                setStatus("all")
                setType("all")
              }}
              className="text-foreground text-xs underline-offset-2 hover:underline"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      ) : (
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
      )}

      {viewAllHref && hasMore ? (
        <Link
          href={viewAllHref}
          className="border-border/60 text-muted-foreground hover:text-foreground hover:bg-muted/40 inline-flex items-center justify-center gap-1.5 border-t px-5 py-3 text-xs font-medium tracking-wide transition-colors"
        >
          View all {filteredRows.length} orders
          <ArrowRight className="size-3.5" />
        </Link>
      ) : null}
    </div>
  )
}

function ChipGroup<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T
  onChange: (v: T) => void
  options: { id: T; label: string }[]
}) {
  return (
    <div className="flex items-center gap-1">
      {options.map((opt) => {
        const active = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            className={cn(
              "rounded-full px-2.5 py-0.5 text-xs transition-colors",
              active
                ? "bg-foreground text-background font-medium"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

function StatusBadge({ status }: { status: Order["status"] }) {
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

function formatShortDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  })
}
