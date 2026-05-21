"use client"

import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { formatPrice } from "@/lib/format"
import type { Package, Tenant } from "@/lib/tenants/types"

import type { CheckoutForm } from "./step-checkout"

export function StepConfirmation({
  tenant,
  pkg,
  form,
  total,
  firstDeliveryDate,
}: {
  tenant: Tenant
  pkg: Package
  form: CheckoutForm
  total: number
  firstDeliveryDate: string
}) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-start gap-7 px-6 py-16 md:px-10 md:py-24">
      <span
        aria-hidden
        className="inline-flex size-12 items-center justify-center rounded-full"
        style={{
          background: "var(--brand-secondary, var(--brand-accent))",
          color: "#0F0F0F",
        }}
      >
        <Check className="size-6" />
      </span>

      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
          You're in
        </p>
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
          Order placed, {form.name.split(" ")[0] || "friend"}.
        </h1>
        <p className="text-muted-foreground max-w-prose">
          We've sent a confirmation to{" "}
          <span className="text-foreground font-medium">{form.email}</span>.
          Your first meals arrive on{" "}
          <span className="text-foreground font-medium">
            {firstDeliveryDate}
          </span>
          .
        </p>
      </div>

      <div className={cn(cardVariants({ variant: "default" }), "flex w-full flex-col gap-3 p-5")}>
        <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
          Summary
        </p>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium tracking-tight">{pkg.name}</span>
          <span className="text-foreground tabular-nums">
            {formatPrice(total, tenant)}
          </span>
        </div>
        <p className="text-muted-foreground text-xs">
          {pkg.durationDays} days · {pkg.totalMeals} meals · delivered 7–9pm
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button asChild size="lg">
          <Link href={`/${tenant.id}/account`}>
            View your portal
            <ArrowRight className="size-4" data-icon="inline-end" />
          </Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href={`/${tenant.id}`}>Back to site</Link>
        </Button>
      </div>
    </div>
  )
}
