"use client"

import * as React from "react"
import {
  ArrowLeft,
  CreditCard,
  Lock,
  MapPin,
  ShieldAlert,
  Store,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { ALLERGEN_LABEL, ALL_ALLERGENS } from "@/lib/allergens"
import { formatPrice } from "@/lib/format"
import type { CustomerMacroPlan } from "@/lib/macros"
import type { Allergen, Package, Tenant } from "@/lib/tenants/types"

import { AutoFillButton } from "./auto-fill-button"
import type {
  FulfillmentType,
  SubscriptionType,
} from "./utils"

export type CheckoutForm = {
  name: string
  email: string
  address: string
  allergens: Allergen[]
  macroProfile: CustomerMacroPlan | null
  card: { number: string; exp: string; cvc: string }
}

export function StepCheckout({
  tenant,
  pkg,
  subscriptionType,
  fulfillment,
  zoneId,
  form,
  onFulfillmentChange,
  onZoneChange,
  onFormChange,
  onBack,
  onPlaceOrder,
  onAutoFill,
}: {
  tenant: Tenant
  pkg: Package
  subscriptionType: SubscriptionType
  fulfillment: FulfillmentType
  zoneId: string | null
  form: CheckoutForm
  onFulfillmentChange: (type: FulfillmentType) => void
  onZoneChange: (zoneId: string) => void
  onFormChange: (form: CheckoutForm) => void
  onBack: () => void
  onPlaceOrder: () => void
  onAutoFill: () => void
}) {
  const subtotal =
    subscriptionType === "recurring" ? pkg.priceSubscription : pkg.priceOneTime
  const zone = tenant.delivery.zones?.find((z) => z.id === zoneId) ?? null
  const deliveryFee = fulfillment === "delivery" && zone ? zone.fee : 0
  const total = subtotal + deliveryFee

  const canSubmit =
    Boolean(form.name) &&
    Boolean(form.email) &&
    Boolean(form.card.number) &&
    Boolean(form.card.exp) &&
    Boolean(form.card.cvc) &&
    (fulfillment === "pickup" ||
      (zoneId !== null && form.address.length > 0))

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10 md:px-10">
      <header className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
            Step 3 of 3
          </p>
          <AutoFillButton onClick={onAutoFill} />
        </div>
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
          Delivery & payment
        </h1>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <form
          className="flex flex-col gap-7"
          onSubmit={(e) => {
            e.preventDefault()
            if (canSubmit) onPlaceOrder()
          }}
        >
          <section className="flex flex-col gap-4">
            <SectionLabel>Fulfillment</SectionLabel>
            <div className="grid gap-2 sm:grid-cols-2">
              <FulfillmentOption
                icon={MapPin}
                title="Delivery"
                body={tenant.delivery.notes ?? "To your door"}
                selected={fulfillment === "delivery"}
                onSelect={() => onFulfillmentChange("delivery")}
              />
              <FulfillmentOption
                icon={Store}
                title="Pickup"
                body={
                  tenant.delivery.pickupAddress ?? "From the restaurant"
                }
                disabled={!tenant.delivery.pickupEnabled}
                selected={fulfillment === "pickup"}
                onSelect={() => onFulfillmentChange("pickup")}
              />
            </div>
          </section>

          {fulfillment === "delivery" ? (
            <section className="flex flex-col gap-4">
              <SectionLabel>Delivery zone</SectionLabel>
              <div className="grid gap-2 sm:grid-cols-3">
                {(tenant.delivery.zones ?? []).map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => onZoneChange(zone.id)}
                    aria-pressed={zoneId === zone.id}
                    className={cn(
                      cardVariants({ variant: "interactive" }),
                      "rounded-xl p-3 text-left",
                      zoneId === zone.id &&
                        "border-foreground/40 ring-foreground/20 ring-2"
                    )}
                  >
                    <p className="text-sm font-medium tracking-tight">
                      {zone.name}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      +{formatPrice(zone.fee, tenant)} delivery
                    </p>
                  </button>
                ))}
              </div>

              <Field
                label="Delivery address"
                value={form.address}
                onChange={(v) => onFormChange({ ...form, address: v })}
                placeholder="Building, street, area"
                multiline
              />
            </section>
          ) : (
            <section className={cn(cardVariants({ variant: "default" }), "flex flex-col gap-1 rounded-xl p-4")}>
              <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
                Pickup
              </p>
              <p className="text-sm">{tenant.delivery.pickupAddress}</p>
              <p className="text-muted-foreground text-xs">
                Ready by 5pm on each delivery day.
              </p>
            </section>
          )}

          <section className="flex flex-col gap-4">
            <SectionLabel>Your details</SectionLabel>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Name"
                value={form.name}
                onChange={(v) => onFormChange({ ...form, name: v })}
                placeholder="Full name"
              />
              <Field
                label="Email"
                type="email"
                value={form.email}
                onChange={(v) => onFormChange({ ...form, email: v })}
                placeholder="you@email.com"
              />
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <SectionLabel>Allergens we should avoid</SectionLabel>
              <span className="text-muted-foreground text-xs">Optional</span>
            </div>
            <p className="text-muted-foreground inline-flex items-start gap-1.5 text-xs">
              <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
              We'll auto-substitute any meal containing one of these. You can
              change this anytime from your portal.
            </p>
            <AllergenPicker
              selected={form.allergens}
              onChange={(allergens) => onFormChange({ ...form, allergens })}
            />
          </section>

          <section className="flex flex-col gap-4">
            <SectionLabel>Payment</SectionLabel>
            <div className={cn(cardVariants({ variant: "default" }), "flex flex-col gap-3 rounded-xl p-4")}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard className="text-muted-foreground size-4" />
                  <span className="text-muted-foreground text-xs">
                    Card details
                  </span>
                </div>
                <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                  <Lock className="size-3" /> Secured by Stripe
                </span>
              </div>
              <Field
                label="Card number"
                value={form.card.number}
                onChange={(v) =>
                  onFormChange({ ...form, card: { ...form.card, number: v } })
                }
                placeholder="4242 4242 4242 4242"
                inputMode="numeric"
              />
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Expiry"
                  value={form.card.exp}
                  onChange={(v) =>
                    onFormChange({ ...form, card: { ...form.card, exp: v } })
                  }
                  placeholder="MM / YY"
                />
                <Field
                  label="CVC"
                  value={form.card.cvc}
                  onChange={(v) =>
                    onFormChange({ ...form, card: { ...form.card, cvc: v } })
                  }
                  placeholder="123"
                  inputMode="numeric"
                />
              </div>
            </div>
          </section>

          <div className="flex items-center justify-between gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onBack}>
              <ArrowLeft className="size-4" data-icon="inline-start" />
              Back
            </Button>
            <Button type="submit" size="lg" disabled={!canSubmit}>
              Place order · {formatPrice(total, tenant)}
            </Button>
          </div>
        </form>

        <OrderSummary
          tenant={tenant}
          pkg={pkg}
          subscriptionType={subscriptionType}
          subtotal={subtotal}
          deliveryFee={deliveryFee}
          total={total}
          fulfillment={fulfillment}
          canSubmit={canSubmit}
          onPlaceOrder={onPlaceOrder}
        />
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
      {children}
    </p>
  )
}

function FulfillmentOption({
  icon: Icon,
  title,
  body,
  selected,
  disabled,
  onSelect,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  body: string
  selected: boolean
  disabled?: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        cardVariants({ variant: "interactive" }),
        "flex items-start gap-3 rounded-xl p-4 text-left",
        selected && "border-foreground/40 ring-foreground/20 ring-2",
        disabled && "pointer-events-none cursor-not-allowed opacity-40"
      )}
    >
      <span
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
          selected
            ? "bg-foreground text-background"
            : "bg-muted text-muted-foreground"
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-medium tracking-tight">{title}</span>
        <span className="text-muted-foreground line-clamp-2 text-xs">
          {body}
        </span>
      </span>
    </button>
  )
}

function AllergenPicker({
  selected,
  onChange,
}: {
  selected: Allergen[]
  onChange: (next: Allergen[]) => void
}) {
  const toggle = (a: Allergen) => {
    onChange(
      selected.includes(a)
        ? selected.filter((x) => x !== a)
        : [...selected, a]
    )
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {ALL_ALLERGENS.map((a) => {
        const active = selected.includes(a)
        return (
          <button
            key={a}
            type="button"
            onClick={() => toggle(a)}
            aria-pressed={active}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium tracking-wide transition-colors",
              active
                ? "bg-foreground text-background border-foreground"
                : "border-border text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            No {ALLERGEN_LABEL[a]}
          </button>
        )
      })}
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  multiline,
  inputMode,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
  multiline?: boolean
  inputMode?: React.HTMLAttributes<HTMLElement>["inputMode"]
}) {
  const inputClass =
    "bg-background placeholder:text-muted-foreground/60 focus-visible:border-foreground/40 focus-visible:ring-foreground/20 w-full rounded-lg border border-border px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2"
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-muted-foreground text-xs font-medium">
        {label}
      </span>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={2}
          className={inputClass}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          inputMode={inputMode}
          className={inputClass}
        />
      )}
    </label>
  )
}

function OrderSummary({
  tenant,
  pkg,
  subscriptionType,
  subtotal,
  deliveryFee,
  total,
  fulfillment,
  canSubmit,
  onPlaceOrder,
}: {
  tenant: Tenant
  pkg: Package
  subscriptionType: SubscriptionType
  subtotal: number
  deliveryFee: number
  total: number
  fulfillment: FulfillmentType
  canSubmit: boolean
  onPlaceOrder: () => void
}) {
  return (
    <aside className={cn(cardVariants({ variant: "elevated" }), "flex h-fit flex-col gap-4 p-5 lg:sticky lg:top-20")}>
      <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
        Order summary
      </p>
      <div className="flex flex-col gap-1">
        <p className="text-base font-medium tracking-tight">{pkg.name}</p>
        <p className="text-muted-foreground text-xs">
          {pkg.durationDays} days · {pkg.mealsPerDay} meals + snack ·{" "}
          {pkg.totalMeals} total
        </p>
      </div>
      <dl className="text-muted-foreground border-border/60 flex flex-col gap-1 border-t pt-3 text-sm">
        <Row label={subscriptionType === "recurring" ? "Subscription" : "One-time"} value={formatPrice(subtotal, tenant)} />
        <Row
          label={fulfillment === "delivery" ? "Delivery" : "Pickup"}
          value={deliveryFee > 0 ? formatPrice(deliveryFee, tenant) : "Free"}
        />
      </dl>
      <div className="border-border/60 flex items-baseline justify-between border-t pt-3">
        <span className="text-sm font-medium tracking-tight">Total</span>
        <span className="text-xl font-medium tracking-tight">
          {formatPrice(total, tenant)}
        </span>
      </div>
      <Button
        type="button"
        size="lg"
        disabled={!canSubmit}
        onClick={onPlaceOrder}
        className="w-full"
      >
        Place order · {formatPrice(total, tenant)}
      </Button>
      {subscriptionType === "recurring" ? (
        <p className="text-muted-foreground text-xs">
          Renews every {pkg.durationDays} days. Pause or cancel anytime.
        </p>
      ) : null}
    </aside>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <dt>{label}</dt>
      <dd className="text-foreground tabular-nums">{value}</dd>
    </div>
  )
}
