"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, PauseCircle, RotateCcw } from "lucide-react"

import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { DisabledAction } from "@/components/owner/disabled-action"
import { OwnerNav } from "@/components/owner/nav"
import type { Customer, Package, Tenant } from "@/lib/tenants/types"

import { BillingTab } from "./billing-tab"
import { OrdersTab } from "./orders-tab"
import { PlanTab } from "./plan-tab"

type TabKey = "plan" | "orders" | "billing"

const TABS: { id: TabKey; label: string }[] = [
  { id: "plan", label: "Plan" },
  { id: "orders", label: "Orders" },
  { id: "billing", label: "Billing" },
]

export function CustomerDetail({
  tenant,
  customer,
  pkg,
}: {
  tenant: Tenant
  customer: Customer
  pkg: Package
}) {
  const [tab, setTab] = React.useState<TabKey>("plan")

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <OwnerNav tenant={tenant} />

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 overflow-x-hidden px-4 py-8 sm:px-6 md:px-10 md:py-10">
        <Link
          href={`/${tenant.id}/dashboard`}
          className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1.5 text-xs font-medium tracking-wide transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          Back to dashboard
        </Link>

        <Header tenant={tenant} customer={customer} pkg={pkg} />

        <TabBar active={tab} onChange={setTab} />

        {tab === "plan" ? (
          <PlanTab tenant={tenant} customer={customer} pkg={pkg} />
        ) : null}
        {tab === "orders" ? (
          <OrdersTab tenant={tenant} customer={customer} />
        ) : null}
        {tab === "billing" ? (
          <BillingTab tenant={tenant} customer={customer} pkg={pkg} />
        ) : null}
      </main>
    </div>
  )
}

function Header({
  tenant,
  customer,
  pkg,
}: {
  tenant: Tenant
  customer: Customer
  pkg: Package
}) {
  const initials = customer.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  const joined = new Date(customer.joinedAt).toLocaleDateString(
    tenant.locale,
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  )

  return (
    <header
      className={cn(
        cardVariants({ variant: "elevated" }),
        "flex min-w-0 flex-col gap-5 p-5 md:p-6"
      )}
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <span
            aria-hidden
            className="bg-muted text-foreground inline-flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold tracking-wide md:size-14 md:text-base"
          >
            {initials}
          </span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-medium tracking-tight md:text-3xl">
                {customer.name}
              </h1>
              <StatusPill status={customer.status} />
            </div>
            <p className="text-muted-foreground truncate text-sm">
              {customer.email} · joined {joined}
            </p>
            <p className="text-muted-foreground truncate text-xs">
              {customer.address}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <DisabledAction variant="outline" size="sm">
            <PauseCircle className="size-3.5" data-icon="inline-start" />
            Pause subscription
          </DisabledAction>
          <DisabledAction variant="outline" size="sm">
            <RotateCcw className="size-3.5" data-icon="inline-start" />
            Issue refund
          </DisabledAction>
        </div>
      </div>

      <div className="border-border/60 grid gap-4 border-t pt-4 sm:grid-cols-3">
        <Meta label="Current package" value={pkg.name} />
        <Meta
          label="Plan"
          value={`${pkg.durationDays} days · ${pkg.mealsPerDay} meals + snack`}
        />
        <Meta
          label="Allergens"
          value={
            customer.allergens.length > 0 ? (
              <span className="flex flex-wrap gap-1">
                {customer.allergens.map((a) => (
                  <span
                    key={a}
                    className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase"
                  >
                    No {a}
                  </span>
                ))}
              </span>
            ) : (
              <span className="text-muted-foreground text-sm">None</span>
            )
          }
        />
      </div>
    </header>
  )
}

function Meta({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-muted-foreground text-[10px] font-medium tracking-[0.18em] uppercase">
        {label}
      </span>
      {typeof value === "string" ? (
        <span className="text-sm font-medium tracking-tight">{value}</span>
      ) : (
        value
      )}
    </div>
  )
}

function StatusPill({ status }: { status: Customer["status"] }) {
  const meta =
    status === "active"
      ? {
          label: "Active",
          cls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
        }
      : status === "paused"
        ? {
            label: "Paused",
            cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
          }
        : {
            label: "Cancelled",
            cls: "bg-red-500/15 text-red-700 dark:text-red-300",
          }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide",
        meta.cls
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  )
}

function TabBar({
  active,
  onChange,
}: {
  active: TabKey
  onChange: (tab: TabKey) => void
}) {
  return (
    <div className="border-border/70 flex items-center gap-1 border-b">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          aria-current={active === t.id ? "page" : undefined}
          className={cn(
            "relative px-3 pb-2 text-sm transition-colors",
            active === t.id
              ? "text-foreground font-medium"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {t.label}
          {active === t.id ? (
            <span
              aria-hidden
              className="bg-foreground absolute right-0 -bottom-px left-0 h-px"
            />
          ) : null}
        </button>
      ))}
    </div>
  )
}
