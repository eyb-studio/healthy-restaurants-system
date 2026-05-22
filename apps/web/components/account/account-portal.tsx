"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { TooltipProvider } from "@workspace/ui/components/tooltip"

import { PanelToggle } from "@/components/panel-toggle"
import type { CustomerMacroPlan } from "@/lib/macros"
import { getPolicy } from "@/lib/tenants/policy"
import type { Allergen, Customer, Package, Tenant } from "@/lib/tenants/types"

import { CurrentPlanSection } from "./current-plan-section"
import { MealPlanSection } from "./meal-plan-section"
import { NextDeliverySection } from "./next-delivery-section"
import type { SubscriptionStatus } from "./utils"

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function AccountPortal({
  tenant,
  customer,
  pkg,
}: {
  tenant: Tenant
  customer: Customer
  pkg: Package
}) {
  const { pauseCapDays } = getPolicy(tenant)
  const [status, setStatusRaw] = React.useState<SubscriptionStatus>(
    customer.status
  )
  const [pausedDaysUsed, setPausedDaysUsed] = React.useState(
    customer.pausedDaysUsed
  )
  const [allergens, setAllergens] = React.useState<Allergen[]>(
    customer.allergens
  )
  // Customer's macro plan is captured at order time only (no portal editor).
  // We still read it so meal picking + the macro footer stay honest.
  const macroProfile: CustomerMacroPlan | null = customer.macroProfile ?? null
  const [showLabelAs, setShowLabelAs] = React.useState<"name" | "id">(
    customer.showLabelAs ?? tenant.defaultLabelDisplay ?? "name"
  )
  const pauseStartedAtRef = React.useRef<number | null>(
    customer.status === "paused" ? Date.now() : null
  )
  const [skipped, setSkipped] = React.useState(false)

  const setStatus = React.useCallback(
    (next: SubscriptionStatus) => {
      setStatusRaw((prev) => {
        if (prev === next) return prev
        if (prev !== "paused" && next === "paused") {
          pauseStartedAtRef.current = Date.now()
        } else if (prev === "paused" && next !== "paused") {
          const startedAt = pauseStartedAtRef.current
          pauseStartedAtRef.current = null
          if (startedAt !== null) {
            const elapsed = Date.now() - startedAt
            // Any non-zero in-session pause counts as ≥1 day so the demo
            // counter ticks visibly. Real product would compute against
            // server time.
            const days = elapsed > 0 ? Math.max(1, Math.ceil(elapsed / MS_PER_DAY)) : 0
            if (days > 0) {
              setPausedDaysUsed((used) =>
                Math.min(pauseCapDays, used + days)
              )
            }
          }
        }
        return next
      })
    },
    [pauseCapDays]
  )

  const firstName = customer.name.split(" ")[0] ?? customer.name

  const greeting =
    status === "cancelled"
      ? `Your ${tenant.brand.name} plan has ended.`
      : status === "paused"
        ? "Your plan is paused — resume any time."
        : skipped
          ? "Next week is skipped. Your plan picks up after that."
          : "Your next delivery is on its way."

  return (
    <TooltipProvider>
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <header className="border-border/60 sticky top-0 z-30 border-b backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-3 md:px-10">
          <Link
            href={`/${tenant.id}`}
            className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm transition-colors"
          >
            <ArrowLeft className="size-4" />
            {tenant.brand.logoUrl ? (
              <span className="relative size-6 overflow-hidden rounded-full">
                <Image
                  src={tenant.brand.logoUrl}
                  alt=""
                  fill
                  sizes="24px"
                  className="object-cover"
                />
              </span>
            ) : null}
            <span className="font-medium tracking-tight">
              {tenant.brand.name}
            </span>
          </Link>
          <PanelToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10 md:px-10">
        <section className="flex flex-col gap-2">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
            Welcome back
          </p>
          <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
            Hi, {firstName}.
          </h1>
          <p className="text-muted-foreground max-w-prose text-sm">
            {greeting}
          </p>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <NextDeliverySection
            tenant={tenant}
            pkg={pkg}
            status={status}
            skipped={skipped}
          />
          <CurrentPlanSection
            tenant={tenant}
            customer={customer}
            pkg={pkg}
            status={status}
            skipped={skipped}
            pausedDaysUsed={pausedDaysUsed}
            pauseCapDays={pauseCapDays}
            allergens={allergens}
            showLabelAs={showLabelAs}
            onStatusChange={setStatus}
            onSkippedChange={setSkipped}
            onAllergensChange={setAllergens}
            onShowLabelAsChange={setShowLabelAs}
          />
        </div>

        <MealPlanSection
          tenant={tenant}
          pkg={pkg}
          customer={customer}
          status={status}
          skipped={skipped}
          allergens={allergens}
          macroProfile={macroProfile}
        />
      </main>
    </div>
    </TooltipProvider>
  )
}
