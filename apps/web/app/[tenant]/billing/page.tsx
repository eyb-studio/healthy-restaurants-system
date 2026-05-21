import { notFound } from "next/navigation"
import { Check, CreditCard } from "lucide-react"

import { cardVariants } from "@workspace/ui/components/card"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"

import { BillingCard } from "@/components/owner/billing-card"
import { DisabledAction } from "@/components/owner/disabled-action"
import { OwnerNav } from "@/components/owner/nav"
import { formatPrice } from "@/lib/format"
import {
  SAAS_TIERS,
  computeSaasBill,
  generateInvoices,
  getTierPrice,
  type SaasTier,
} from "@/lib/saas-billing"
import { getTenant } from "@/lib/tenants/registry"
import type { Tenant } from "@/lib/tenants/types"

export default async function TenantBillingPage({
  params,
}: {
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  const bill = computeSaasBill(tenant)
  const invoices = generateInvoices(tenant)

  return (
    <TooltipProvider>
      <div className="bg-background text-foreground flex min-h-svh flex-col">
        <OwnerNav tenant={tenant} />

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 md:px-10 md:py-10">
          <header className="flex flex-col gap-2">
            <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
              Billing
            </p>
            <h1 className="text-2xl font-medium tracking-tight sm:text-3xl md:text-4xl">
              Your subscription
            </h1>
            <p className="text-muted-foreground text-sm">
              Plan, invoices, and payment method for {tenant.brand.name}.
            </p>
          </header>

          <section>
            <BillingCard tenant={tenant} showManageLink={false} />
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-sm font-medium tracking-[0.18em] uppercase text-muted-foreground">
              Plans
            </h2>
            <div className="grid gap-3 md:grid-cols-3">
              {SAAS_TIERS.map((tier) => (
                <TierCard
                  key={tier.id}
                  tier={tier}
                  tenant={tenant}
                  isCurrent={tier.id === bill.tier.id}
                />
              ))}
            </div>
          </section>

          <section className="grid gap-4 lg:grid-cols-[3fr_2fr]">
            <InvoicesCard tenant={tenant} invoices={invoices} />
            <PaymentMethodCard />
          </section>
        </main>
      </div>
    </TooltipProvider>
  )
}

function TierCard({
  tier,
  tenant,
  isCurrent,
}: {
  tier: SaasTier
  tenant: Tenant
  isCurrent: boolean
}) {
  const price = getTierPrice(tenant.currency, tier)
  return (
    <div
      className={cn(
        cardVariants({ variant: isCurrent ? "elevated" : "default" }),
        "flex flex-col gap-4 p-5",
        isCurrent && "border-foreground/40 ring-foreground/10 ring-2"
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium tracking-tight">{tier.name}</p>
        {isCurrent ? (
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase"
            style={{
              background: "var(--brand-accent)",
              color: "var(--brand-accent-foreground)",
            }}
          >
            <Check className="size-2.5" />
            Current
          </span>
        ) : null}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-medium tracking-tight tabular-nums">
          {formatPrice(price, tenant)}
        </span>
        <span className="text-muted-foreground text-xs">/mo</span>
      </div>
      <p className="text-muted-foreground text-sm">{tier.description}</p>
      <DisabledAction
        variant={isCurrent ? "outline" : "default"}
        size="sm"
        className="w-full"
      >
        {isCurrent ? "Current plan" : "Switch to " + tier.name}
      </DisabledAction>
    </div>
  )
}

function InvoicesCard({
  tenant,
  invoices,
}: {
  tenant: Tenant
  invoices: ReturnType<typeof generateInvoices>
}) {
  return (
    <div className={cn(cardVariants({ variant: "default" }), "flex flex-col gap-4 p-5")}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium tracking-tight">Invoices</p>
        <span className="text-muted-foreground text-xs">Last {invoices.length} months</span>
      </div>
      <ul className="flex flex-col">
        {invoices.map((inv, i) => {
          const formattedDate = new Date(inv.date).toLocaleDateString(
            tenant.locale,
            { day: "numeric", month: "short", year: "numeric" }
          )
          return (
            <li
              key={inv.id}
              className={cn(
                "flex items-center justify-between gap-3 py-3",
                i !== invoices.length - 1 && "border-border/60 border-b"
              )}
            >
              <div className="flex min-w-0 flex-col">
                <p className="text-sm font-medium tracking-tight">
                  {inv.tierName} plan · {formattedDate}
                </p>
                <p className="text-muted-foreground font-mono text-[11px]">
                  {inv.id}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase",
                    inv.status === "paid"
                      ? "bg-muted text-muted-foreground"
                      : "bg-foreground text-background"
                  )}
                >
                  {inv.status}
                </span>
                <span className="text-sm font-medium tabular-nums">
                  {formatPrice(inv.amount, tenant)}
                </span>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function PaymentMethodCard() {
  return (
    <div className={cn(cardVariants({ variant: "default" }), "flex flex-col gap-4 p-5")}>
      <p className="text-sm font-medium tracking-tight">Payment method</p>
      <div className="flex items-center gap-3 rounded-xl border border-border/60 p-3">
        <span className="inline-flex size-9 items-center justify-center rounded-md bg-muted">
          <CreditCard className="text-muted-foreground size-4" />
        </span>
        <div className="flex min-w-0 flex-col">
          <p className="text-sm font-medium tracking-tight">Visa •••• 4242</p>
          <p className="text-muted-foreground text-xs">Expires 04 / 2028</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <DisabledAction size="sm" variant="outline">
          Update card
        </DisabledAction>
        <DisabledAction size="sm" variant="ghost">
          Download invoices
        </DisabledAction>
      </div>
    </div>
  )
}
