"use client"

import { ArrowRight } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { formatPrice } from "@/lib/format"
import type { Package, Tenant } from "@/lib/tenants/types"

import { AutoFillButton } from "./auto-fill-button"
import type { SubscriptionType } from "./utils"

export function StepPackage({
  tenant,
  subscriptionType,
  onSubscriptionChange,
  selectedPackageId,
  onSelect,
  onContinue,
  onAutoFill,
}: {
  tenant: Tenant
  subscriptionType: SubscriptionType
  onSubscriptionChange: (type: SubscriptionType) => void
  selectedPackageId: string | null
  onSelect: (packageId: string) => void
  onContinue: () => void
  onAutoFill: () => void
}) {
  const packages = [...tenant.packages].sort(
    (a, b) => a.priceSubscription - b.priceSubscription
  )

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10 md:px-10">
      <header className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
            Step 1 of 3
          </p>
          <AutoFillButton onClick={onAutoFill} />
        </div>
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
          Choose your package
        </h1>
        <p className="text-muted-foreground max-w-prose text-sm">
          Pick a plan that fits your week. You can swap meals and skip days
          later.
        </p>
      </header>

      <SubscriptionToggle
        value={subscriptionType}
        onChange={onSubscriptionChange}
      />

      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {packages.map((pkg) => (
          <li key={pkg.id}>
            <PackageCard
              tenant={tenant}
              pkg={pkg}
              subscriptionType={subscriptionType}
              selected={pkg.id === selectedPackageId}
              onSelect={() => onSelect(pkg.id)}
            />
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-end">
        <Button
          size="lg"
          onClick={onContinue}
          disabled={!selectedPackageId}
        >
          Continue
          <ArrowRight className="size-4" data-icon="inline-end" />
        </Button>
      </div>
    </div>
  )
}

function SubscriptionToggle({
  value,
  onChange,
}: {
  value: SubscriptionType
  onChange: (v: SubscriptionType) => void
}) {
  return (
    <div className="bg-muted/60 inline-flex w-fit rounded-full p-1">
      {(
        [
          { id: "one-time", label: "One-time" },
          { id: "recurring", label: "Subscribe & save" },
        ] as const
      ).map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          aria-pressed={value === opt.id}
          className={cn(
            "rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
            value === opt.id
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {opt.label}
          {opt.id === "recurring" ? (
            <span
              className="ml-2 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-semibold tracking-wider uppercase"
              style={{
                background: "var(--brand-tertiary, var(--brand-accent))",
                color: "#FFFFFF",
              }}
            >
              Save 10%
            </span>
          ) : null}
        </button>
      ))}
    </div>
  )
}

function PackageCard({
  tenant,
  pkg,
  subscriptionType,
  selected,
  onSelect,
}: {
  tenant: Tenant
  pkg: Package
  subscriptionType: SubscriptionType
  selected: boolean
  onSelect: () => void
}) {
  const price =
    subscriptionType === "recurring" ? pkg.priceSubscription : pkg.priceOneTime
  const perMeal = Math.round(price / pkg.totalMeals)

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        cardVariants({ variant: "interactive" }),
        "group relative flex h-full w-full flex-col gap-4 p-5 text-left",
        selected && "border-foreground/40 ring-foreground/20 ring-2"
      )}
    >
      {pkg.badge ? (
        <span
          className="absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase"
          style={{
            background:
              pkg.badge === "Most popular"
                ? "var(--brand-tertiary, var(--brand-accent))"
                : "var(--brand-secondary, var(--brand-accent))",
            color: pkg.badge === "Most popular" ? "#FFFFFF" : "#0F0F0F",
          }}
        >
          {pkg.badge}
        </span>
      ) : null}

      <div className="flex flex-col gap-1">
        <p className="text-base font-medium tracking-tight">{pkg.name}</p>
        <p className="text-muted-foreground text-xs">
          {pkg.durationDays} days · {pkg.mealsPerDay} meals + snack
        </p>
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-medium tracking-tight">
          {formatPrice(price, tenant)}
        </span>
        <span className="text-muted-foreground text-xs">
          ≈ {formatPrice(perMeal, tenant)} / meal
        </span>
      </div>

      <ul className="text-muted-foreground flex flex-col gap-1 text-sm">
        <li>{pkg.totalMeals} total meals</li>
        <li>Daily delivery 7–9pm</li>
        <li>Swap or skip any meal</li>
      </ul>

      <div className="border-border/60 mt-auto flex items-center justify-between border-t pt-3">
        <span className="text-muted-foreground text-xs">
          {subscriptionType === "recurring" ? "Auto-renews" : "Single purchase"}
        </span>
        <span
          className={cn(
            "inline-flex size-5 items-center justify-center rounded-full text-[10px] transition-colors",
            selected
              ? "bg-primary text-primary-foreground"
              : "border-border bg-background text-muted-foreground border"
          )}
          aria-hidden
        >
          {selected ? "✓" : ""}
        </span>
      </div>
    </button>
  )
}
