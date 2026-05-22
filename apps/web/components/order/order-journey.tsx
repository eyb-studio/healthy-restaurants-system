"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { PanelToggle } from "@/components/panel-toggle"
import { useTenant } from "@/components/tenant-provider"
import { formatPrice } from "@/lib/format"
import { DEFAULT_TARGET, type CustomerMacroPlan } from "@/lib/macros"
import { addIsoDays, todayIso } from "@/lib/schedule"
import type { Package, Tenant } from "@/lib/tenants/types"

import { MacroFooter } from "./macro-footer"
import { ProgressDots, type ProgressStep } from "./progress-dots"
import { StepCheckout, type CheckoutForm } from "./step-checkout"
import { StepConfirmation } from "./step-confirmation"
import { StepMacros } from "./step-macros"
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

type StepKey = "package" | "macros" | "review" | "checkout" | "confirm"

const EMPTY_FORM: CheckoutForm = {
  name: "",
  email: "",
  address: "",
  allergens: [],
  macroProfile: null,
  card: { number: "", exp: "", cvc: "" },
}

const DEMO_FORM: CheckoutForm = {
  name: "Sara Al Suwaidi",
  email: "sara.s@example.ae",
  address: "Building 14, Al Jerf 2, Ajman",
  allergens: ["nuts", "shellfish"],
  macroProfile: null,
  card: { number: "4242 4242 4242 4242", exp: "04 / 28", cvc: "123" },
}

function buildSteps(pkg: Package | null): ProgressStep[] {
  const steps: ProgressStep[] = [{ id: "package", label: "Package" }]
  if (pkg?.customMacro) steps.push({ id: "macros", label: "Macros" })
  steps.push({ id: "review", label: "Meals" })
  steps.push({ id: "checkout", label: "Checkout" })
  return steps
}

export function OrderJourney({ tenant: _initialTenant }: { tenant: Tenant }) {
  // Pull from the provider so admin edits (packages, menu, schedule) made
  // via localStorage overrides reach the customer order flow live.
  // The prop is kept only so the server page can still pass the seed tenant
  // and perform empty-state gating.
  void _initialTenant
  const tenant = useTenant()

  const [step, setStep] = React.useState<StepKey>("package")
  const [visited, setVisited] = React.useState<Set<StepKey>>(
    () => new Set(["package"])
  )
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
  const steps = React.useMemo(() => buildSteps(pkg), [pkg])

  const goTo = React.useCallback((id: StepKey) => {
    setStep(id)
    setVisited((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev)
      next.add(id)
      return next
    })
  }, [])

  // If user goes back to step 1 and picks a different package, drop "macros"
  // from visited so it stops appearing as a clickable step.
  React.useEffect(() => {
    if (!pkg?.customMacro && step === "macros") {
      goTo("review")
    }
  }, [pkg?.customMacro, step, goTo])

  const handleMacroChange = React.useCallback(
    (macroProfile: CustomerMacroPlan) => {
      setForm((prev) => ({ ...prev, macroProfile }))
    },
    []
  )

  // When the customer switches to a non-custom package, clear the macro plan
  // so downstream consumers fall back to DEFAULT_TARGET.
  React.useEffect(() => {
    if (!pkg?.customMacro && form.macroProfile) {
      setForm((prev) => ({ ...prev, macroProfile: null }))
    }
  }, [pkg?.customMacro, form.macroProfile])

  const picker = React.useMemo(
    () => ({
      id: "draft",
      allergens: form.allergens,
      macroProfile: form.macroProfile,
    }),
    [form.allergens, form.macroProfile]
  )

  const startIsoDate = React.useMemo(() => addIsoDays(todayIso(), 1), [])
  const macros = React.useMemo(() => {
    if (!pkg) return null
    const entries = resolveMeals(
      pkg,
      tenant.menu,
      tenant.schedule,
      startIsoDate,
      overrides,
      picker,
      tenant.ingredients
    )
    return computeMacros(entries)
  }, [
    pkg,
    tenant.menu,
    tenant.schedule,
    tenant.ingredients,
    startIsoDate,
    overrides,
    picker,
  ])

  const handleSaveOverride = (
    index: number,
    update: { swappedMealId?: string; flags: CustomizeFlags; note: string }
  ) => {
    setOverrides((prev) => {
      const next = { ...prev }
      const hasFlag =
        update.flags.noNuts ||
        update.flags.noDairy ||
        update.flags.lessSpice
      const trimmedNote = update.note.trim()
      const hasNote = trimmedNote.length > 0
      if (!update.swappedMealId && !hasFlag && !hasNote) {
        delete next[index]
        return next
      }
      next[index] = {
        swappedMealId: update.swappedMealId,
        flags: hasFlag ? update.flags : undefined,
        note: hasNote ? trimmedNote : undefined,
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
    setForm((prev) => ({ ...DEMO_FORM, macroProfile: prev.macroProfile }))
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

  const stepBefore = (id: StepKey): StepKey | null => {
    const idx = steps.findIndex((s) => s.id === id)
    if (idx <= 0) return null
    return steps[idx - 1]!.id as StepKey
  }
  const stepAfter = (id: StepKey): StepKey | null => {
    const idx = steps.findIndex((s) => s.id === id)
    if (idx < 0 || idx >= steps.length - 1) return null
    return steps[idx + 1]!.id as StepKey
  }

  const showFooter =
    macros !== null && (step === "review" || step === "checkout")

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <Nav
        tenant={tenant}
        step={step}
        steps={steps}
        visited={visited}
        onJump={(id) => goTo(id as StepKey)}
      />

      <main className="flex-1">
        {step === "package" ? (
          <StepPackage
            tenant={tenant}
            subscriptionType={subscriptionType}
            onSubscriptionChange={setSubscriptionType}
            selectedPackageId={selectedPackageId}
            onSelect={setSelectedPackageId}
            onContinue={() => {
              const next = stepAfter("package")
              if (next) goTo(next)
            }}
            onAutoFill={handleAutoFillStep1}
          />
        ) : null}

        {step === "macros" && pkg ? (
          <StepMacros
            pkg={pkg}
            value={form.macroProfile}
            onChange={handleMacroChange}
            onBack={() => {
              const prev = stepBefore("macros")
              if (prev) goTo(prev)
            }}
            onContinue={() => {
              const next = stepAfter("macros")
              if (next) goTo(next)
            }}
          />
        ) : null}

        {step === "review" && pkg ? (
          <StepReview
            tenant={tenant}
            pkg={pkg}
            allergens={form.allergens}
            macroProfile={form.macroProfile}
            overrides={overrides}
            onSaveOverride={handleSaveOverride}
            onBack={() => {
              const prev = stepBefore("review")
              if (prev) goTo(prev)
            }}
            onContinue={() => {
              const next = stepAfter("review")
              if (next) goTo(next)
            }}
          />
        ) : null}

        {step === "checkout" && pkg ? (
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
            onBack={() => {
              const prev = stepBefore("checkout")
              if (prev) goTo(prev)
            }}
            onPlaceOrder={() => goTo("confirm")}
            onAutoFill={handleAutoFillCheckout}
          />
        ) : null}

        {step === "confirm" && pkg ? (
          <StepConfirmation
            tenant={tenant}
            pkg={pkg}
            form={form}
            total={total}
            firstDeliveryDate={firstDeliveryDate}
          />
        ) : null}
      </main>

      {showFooter && macros ? (
        <MacroFooter
          macros={macros.perDay}
          targets={form.macroProfile?.targets ?? DEFAULT_TARGET}
          label={
            step === "checkout"
              ? `Plan total · ${formatPrice(subtotal, tenant)}`
              : form.macroProfile
                ? "Per day · your custom plan"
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
  steps,
  visited,
  onJump,
}: {
  tenant: Tenant
  step: StepKey
  steps: ProgressStep[]
  visited: ReadonlySet<StepKey>
  onJump: (id: string) => void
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

        <div className="flex items-center gap-4">
          {step !== "confirm" ? (
            <ProgressDots
              steps={steps}
              current={step}
              visited={visited}
              onJump={onJump}
            />
          ) : (
            <span className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
              Confirmed
            </span>
          )}
          <PanelToggle />
        </div>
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
