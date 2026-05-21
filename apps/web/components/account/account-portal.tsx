"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import type { Customer, Package, Tenant } from "@/lib/tenants/types"

import { CurrentPlanSection } from "./current-plan-section"
import { MealPlanSection } from "./meal-plan-section"
import { NextDeliverySection } from "./next-delivery-section"
import type { SubscriptionStatus } from "./utils"

export function AccountPortal({
  tenant,
  customer,
  pkg,
}: {
  tenant: Tenant
  customer: Customer
  pkg: Package
}) {
  const [status, setStatus] = React.useState<SubscriptionStatus>(
    customer.status
  )
  const [skipped, setSkipped] = React.useState(false)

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
          <span className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
            Your account
          </span>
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
            onStatusChange={setStatus}
            onSkippedChange={setSkipped}
          />
        </div>

        <MealPlanSection
          tenant={tenant}
          pkg={pkg}
          status={status}
          skipped={skipped}
        />
      </main>
    </div>
  )
}
