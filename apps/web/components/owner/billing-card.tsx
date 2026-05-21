import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"

import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { formatPrice } from "@/lib/format"
import { computeSaasBill } from "@/lib/saas-billing"
import type { Tenant } from "@/lib/tenants/types"

export function BillingCard({
  tenant,
  showManageLink = true,
}: {
  tenant: Tenant
  showManageLink?: boolean
}) {
  const bill = computeSaasBill(tenant)
  const formattedNextCharge = new Date(bill.nextChargeDate).toLocaleDateString(
    tenant.locale,
    { day: "numeric", month: "short", year: "numeric" }
  )

  return (
    <div
      className={cn(
        cardVariants({ variant: "default" }),
        "flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between md:gap-8"
      )}
    >
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="inline-flex size-7 items-center justify-center rounded-full"
            style={{
              background: "var(--brand-accent)",
              color: "var(--brand-accent-foreground)",
            }}
          >
            <Sparkles className="size-3.5" />
          </span>
          <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
            Your subscription
          </p>
        </div>
        <p className="text-lg font-medium tracking-tight">
          {bill.tier.name} plan
        </p>
        <p className="text-muted-foreground text-sm">
          {bill.tier.description} ·{" "}
          <span className="text-foreground tabular-nums">
            {bill.activeCustomers}
          </span>{" "}
          currently active
        </p>
      </div>

      <div className="flex flex-col items-start gap-1 md:items-end">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-medium tracking-tight tabular-nums">
            {formatPrice(bill.price, tenant)}
          </span>
          <span className="text-muted-foreground text-sm">/mo</span>
        </div>
        <p className="text-muted-foreground text-xs">
          Next charge {formattedNextCharge}
        </p>
        {showManageLink ? (
          <Link
            href={`/${tenant.id}/billing`}
            className="text-foreground hover:text-foreground/80 mt-1 inline-flex items-center gap-1 text-xs font-medium"
          >
            Manage billing
            <ArrowRight className="size-3" />
          </Link>
        ) : null}
      </div>
    </div>
  )
}
