"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { formatPrice } from "@/lib/format"
import type { Tenant } from "@/lib/tenants/types"

import { MacroFooter } from "./macro-footer"
import { ProgressDots } from "./progress-dots"
import { StepCheckout, type CheckoutForm } from "./step-checkout"
import { StepConfirmation } from "./step-confirmation"
import { StepPackage } from "./step-package"
import { StepReview } from "./step-review"
import {
  computeMacros,
  resolveMeals,
  selectedPackageOr,
  type CustomizeFlags,
  type FulfillmentType,
  type OrderOverride,
  type SubscriptionType,
} from "./utils"

const EMPTY_FORM: CheckoutForm = {
  name: "",
  email: "",
  address: "",
  card: { number: "", exp: "", cvc: "" },
}

const DEMO_FORM: CheckoutForm = {
  name: "Sara Al Suwaidi",
  email: "sara.s@example.ae",
  address: "Building 14, Al Jerf 2, Ajman",
  card: { number: "4242 4242 4242 4242", exp: "04 / 28", cvc: "123" },
}

export function OrderJourney({ tenant }: { tenant: Tenant }) {
  const [step, setStep] = React.useState<1 | 2 | 3 | 4>(1)
  const [subscriptionType, setSubscriptionType] =
    React.useState<SubscriptionType>("recurring")
  const [selectedPackageId, setSelectedPackageId] = React.useState<
    string | null
  >(() => tenant.packages.find((p) => p.badge === "Most popular")?.id ?? null)
  const [overrides, setOverrides] = React.useState<
    Record<number, OrderOverride>
  >({})
  const [fulfillment, setFulfillment] =
    React.useState<FulfillmentType>("delivery")
  const [zoneId, setZoneId] = React.useState<string | null>(
    () => tenant.delivery.zones?.[0]?.id ?? null
  )
  const [form, setForm] = React.useState<CheckoutForm>(EMPTY_FORM)

  const pkg = selectedPackageOr(tenant, selectedPackageId)

  const macros = React.useMemo(() => {
    if (!pkg) return null
    const entries = resolveMeals(pkg, tenant.menu, overrides)
    return computeMacros(entries)
  }, [pkg, tenant.menu, overrides])

  const handleSaveOverride = (
    index: number,
    update: { swappedMealId?: string; flags: CustomizeFlags }
  ) => {
    setOverrides((prev) => {
      const next = { ...prev }
      const hasFlag =
        update.flags.noNuts ||
        update.flags.noDairy ||
        update.flags.lessSpice
      if (!update.swappedMealId && !hasFlag) {
        delete next[index]
        return next
      }
      next[index] = {
        swappedMealId: update.swappedMealId,
        flags: hasFlag ? update.flags : undefined,
      }
      return next
    })
  }

  const handleAutoFillStep1 = () => {
    const popular = tenant.packages.find((p) => p.badge === "Most popular")
    setSubscriptionType("recurring")
    setSelectedPackageId(popular?.id ?? tenant.packages[0]?.id ?? null)
  }

  const handleAutoFillCheckout = () => {
    setFulfillment("delivery")
    setZoneId(tenant.delivery.zones?.[0]?.id ?? null)
    setForm(DEMO_FORM)
  }

  const subtotal =
    pkg && subscriptionType === "recurring"
      ? pkg.priceSubscription
      : pkg
        ? pkg.priceOneTime
        : 0
  const zone = tenant.delivery.zones?.find((z) => z.id === zoneId) ?? null
  const deliveryFee = fulfillment === "delivery" && zone ? zone.fee : 0
  const total = subtotal + deliveryFee

  const firstDeliveryDate = React.useMemo(() => formatDate(addDays(2)), [])

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <Nav tenant={tenant} step={step} onJump={(s) => setStep(s as 1 | 2 | 3)} />

      <main className="flex-1">
        {step === 1 ? (
          <StepPackage
            tenant={tenant}
            subscriptionType={subscriptionType}
            onSubscriptionChange={setSubscriptionType}
            selectedPackageId={selectedPackageId}
            onSelect={setSelectedPackageId}
            onContinue={() => setStep(2)}
            onAutoFill={handleAutoFillStep1}
          />
        ) : null}

        {step === 2 && pkg ? (
          <StepReview
            tenant={tenant}
            pkg={pkg}
            overrides={overrides}
            onSaveOverride={handleSaveOverride}
            onBack={() => setStep(1)}
            onContinue={() => setStep(3)}
          />
        ) : null}

        {step === 3 && pkg ? (
          <StepCheckout
            tenant={tenant}
            pkg={pkg}
            subscriptionType={subscriptionType}
            fulfillment={fulfillment}
            zoneId={zoneId}
            form={form}
            onFulfillmentChange={setFulfillment}
            onZoneChange={setZoneId}
            onFormChange={setForm}
            onBack={() => setStep(2)}
            onPlaceOrder={() => setStep(4)}
            onAutoFill={handleAutoFillCheckout}
          />
        ) : null}

        {step === 4 && pkg ? (
          <StepConfirmation
            tenant={tenant}
            pkg={pkg}
            form={form}
            total={total}
            firstDeliveryDate={firstDeliveryDate}
          />
        ) : null}
      </main>

      {macros && (step === 2 || step === 3) ? (
        <MacroFooter
          macros={macros.perDay}
          label={
            step === 3
              ? `Plan total · ${formatPrice(subtotal, tenant)}`
              : "Per day average"
          }
        />
      ) : null}
    </div>
  )
}

function Nav({
  tenant,
  step,
  onJump,
}: {
  tenant: Tenant
  step: 1 | 2 | 3 | 4
  onJump: (step: number) => void
}) {
  return (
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

        {step < 4 ? (
          <ProgressDots step={step} onJump={onJump} />
        ) : (
          <span className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
            Confirmed
          </span>
        )}
      </div>
    </header>
  )
}

function addDays(days: number): Date {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d
}

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
}
