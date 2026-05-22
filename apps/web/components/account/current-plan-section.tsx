"use client"

import * as React from "react"
import Link from "next/link"
import {
  Calendar,
  CalendarOff,
  AtSign,
  LifeBuoy,
  MapPin,
  Pause,
  Phone,
  Play,
  Sparkles,
  Tag,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"

import { ALLERGEN_LABEL, ALL_ALLERGENS } from "@/lib/allergens"
import { formatPrice } from "@/lib/format"
import { getPolicy } from "@/lib/tenants/policy"
import type { Allergen, Customer, Package, Tenant } from "@/lib/tenants/types"

import { addDays, computeRefund, formatShortDate } from "./utils"
import type { SubscriptionStatus } from "./utils"

export function CurrentPlanSection({
  tenant,
  customer,
  pkg,
  status,
  skipped,
  pausedDaysUsed,
  pauseCapDays,
  allergens,
  showLabelAs,
  onStatusChange,
  onSkippedChange,
  onAllergensChange,
  onShowLabelAsChange,
}: {
  tenant: Tenant
  customer: Customer
  pkg: Package
  status: SubscriptionStatus
  skipped: boolean
  pausedDaysUsed: number
  pauseCapDays: number
  allergens: Allergen[]
  showLabelAs: "name" | "id"
  onStatusChange: (s: SubscriptionStatus) => void
  onSkippedChange: (v: boolean) => void
  onAllergensChange: (next: Allergen[]) => void
  onShowLabelAsChange: (next: "name" | "id") => void
}) {
  const [confirmingCancel, setConfirmingCancel] = React.useState(false)
  const [confirmingPause, setConfirmingPause] = React.useState(false)
  const pauseRemaining = Math.max(0, pauseCapDays - pausedDaysUsed)
  const pauseCapped = pauseRemaining <= 0

  const skipRange = React.useMemo(() => {
    const start = addDays(new Date(), 1)
    const end = addDays(new Date(), 7)
    return `${formatShortDate(start, tenant.locale)} – ${formatShortDate(end, tenant.locale)}`
  }, [tenant.locale])

  return (
    <div
      className={cn(
        cardVariants({ variant: "elevated" }),
        "flex min-w-0 flex-col gap-5 p-5"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-muted-foreground min-w-0 text-xs font-medium tracking-[0.18em] uppercase">
          Current plan
        </span>
        <StatusPill status={status} />
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-xl font-medium tracking-tight">{pkg.name}</p>
        <p className="text-muted-foreground text-sm">
          {pkg.durationDays} days · {pkg.mealsPerDay} meals + snack ·{" "}
          {formatPrice(pkg.priceSubscription, tenant)} per cycle
        </p>
      </div>

      <AllergenPreferences
        allergens={allergens}
        onChange={onAllergensChange}
      />

      <LabelDisplayPreference
        customer={customer}
        value={showLabelAs}
        onChange={onShowLabelAsChange}
      />

      {skipped && status === "active" ? (
        <div className="flex items-start gap-3 rounded-xl bg-amber-500/15 p-3 text-amber-900 dark:text-amber-100">
          <CalendarOff className="mt-0.5 size-4 shrink-0" />
          <div className="flex flex-col gap-0.5 text-xs">
            <p className="font-semibold tracking-tight">Next week skipped</p>
            <p className="opacity-80">{skipRange}</p>
          </div>
          <button
            type="button"
            onClick={() => onSkippedChange(false)}
            className="ml-auto rounded-full bg-amber-900/15 px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase transition-colors hover:bg-amber-900/25 dark:bg-amber-100/15 dark:hover:bg-amber-100/25"
          >
            Undo
          </button>
        </div>
      ) : null}

      <div className="border-border/60 mt-auto flex flex-col gap-2 border-t pt-4">
        {status === "cancelled" ? (
          <>
            <p className="text-muted-foreground text-xs">
              Plan is no longer active. Start a fresh one any time.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" asChild>
                <Link href={`/${tenant.id}/order`}>Start a new plan</Link>
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {status === "paused" ? (
              <Button size="sm" onClick={() => onStatusChange("active")}>
                <Play className="size-3.5" data-icon="inline-start" />
                Resume
              </Button>
            ) : pauseCapped ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex" tabIndex={0}>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled
                      aria-disabled="true"
                    >
                      <Pause className="size-3.5" data-icon="inline-start" />
                      Pause plan
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top">
                  Pause limit reached for this subscription.
                </TooltipContent>
              </Tooltip>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setConfirmingPause(true)}
              >
                <Pause className="size-3.5" data-icon="inline-start" />
                Pause plan
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              disabled={status === "paused" || skipped}
              onClick={() => onSkippedChange(true)}
            >
              <Calendar className="size-3.5" data-icon="inline-start" />
              Skip next week
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmingCancel(true)}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive ms-auto"
            >
              Cancel
            </Button>
          </div>
        )}
      </div>

      {customer.subscriptionType === "one-time" ? (
        <SupportCancelDialog
          open={confirmingCancel}
          tenant={tenant}
          onOpenChange={setConfirmingCancel}
        />
      ) : (
        <CancelDialog
          open={confirmingCancel}
          tenant={tenant}
          customer={customer}
          pkg={pkg}
          onOpenChange={setConfirmingCancel}
          onConfirm={() => {
            onStatusChange("cancelled")
            setConfirmingCancel(false)
          }}
        />
      )}

      <PauseDialog
        open={confirmingPause}
        onOpenChange={setConfirmingPause}
        pauseRemaining={pauseRemaining}
        pauseCapDays={pauseCapDays}
        onConfirm={() => {
          onStatusChange("paused")
          setConfirmingPause(false)
        }}
      />
    </div>
  )
}

function AllergenPreferences({
  allergens,
  onChange,
}: {
  allergens: Allergen[]
  onChange: (next: Allergen[]) => void
}) {
  const toggle = (a: Allergen) => {
    onChange(
      allergens.includes(a)
        ? allergens.filter((x) => x !== a)
        : [...allergens, a]
    )
  }
  return (
    <div className="border-border/60 flex flex-col gap-2 border-t pt-4">
      <div className="flex items-center gap-1.5">
        <Sparkles className="text-muted-foreground size-3" />
        <span className="text-muted-foreground text-xs">
          Allergens we should avoid
        </span>
        {allergens.length > 0 ? (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-muted-foreground hover:text-foreground ms-auto text-[10px] underline-offset-2 hover:underline"
          >
            Clear
          </button>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ALL_ALLERGENS.map((a) => {
          const active = allergens.includes(a)
          return (
            <button
              key={a}
              type="button"
              onClick={() => toggle(a)}
              aria-pressed={active}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide transition-colors",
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
    </div>
  )
}

function LabelDisplayPreference({
  customer,
  value,
  onChange,
}: {
  customer: Customer
  value: "name" | "id"
  onChange: (next: "name" | "id") => void
}) {
  return (
    <div className="border-border/60 flex flex-col gap-2 border-t pt-4">
      <div className="flex items-center gap-1.5">
        <Tag className="text-muted-foreground size-3" />
        <span className="text-muted-foreground text-xs">
          On my kitchen labels, show
        </span>
      </div>
      <div
        role="radiogroup"
        aria-label="Label identifier"
        className="border-border inline-flex w-fit overflow-hidden rounded-md border"
      >
        <LabelDisplayButton
          active={value === "name"}
          onClick={() => onChange("name")}
          label="My name"
        />
        <LabelDisplayButton
          active={value === "id"}
          onClick={() => onChange("id")}
          label="Customer ID"
          sub={customer.id}
        />
      </div>
      <p className="text-muted-foreground text-[11px] leading-snug">
        Pick the customer ID option if you&apos;d rather not have your name on
        the sticker that arrives with your meals.
      </p>
    </div>
  )
}

function LabelDisplayButton({
  active,
  onClick,
  label,
  sub,
}: {
  active: boolean
  onClick: () => void
  label: string
  sub?: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 px-3 py-1.5 text-xs transition-colors",
        active
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      )}
    >
      <span>{label}</span>
      {sub ? (
        <span
          className={cn(
            "font-mono text-[10px] tracking-wider uppercase",
            active ? "opacity-70" : "opacity-60"
          )}
        >
          {sub}
        </span>
      ) : null}
    </button>
  )
}

function PauseDialog({
  open,
  onOpenChange,
  pauseRemaining,
  pauseCapDays,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  pauseRemaining: number
  pauseCapDays: number
  onConfirm: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="gap-2">
          <DialogTitle>Pause your plan?</DialogTitle>
          <DialogDescription>
            You have <strong className="text-foreground">{pauseRemaining} days</strong>{" "}
            of pause time remaining. Resume any time — pause auto-ends at{" "}
            {pauseCapDays} cumulative days.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Not now
          </Button>
          <Button onClick={onConfirm}>
            <Pause className="size-3.5" data-icon="inline-start" />
            Pause plan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function StatusPill({ status }: { status: SubscriptionStatus }) {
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

function SupportCancelDialog({
  open,
  onOpenChange,
  tenant,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  tenant: Tenant
}) {
  const contact = tenant.contact
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="gap-2">
          <div
            aria-hidden
            className="inline-flex size-9 items-center justify-center self-start rounded-full"
            style={{
              background: "var(--brand-accent)",
              color: "var(--brand-accent-foreground)",
            }}
          >
            <LifeBuoy className="size-4" />
          </div>
          <DialogTitle>Cancel a one-time order? Talk to us.</DialogTitle>
          <DialogDescription>
            One-time orders are confirmed for prep, so cancellations are
            handled by the {tenant.brand.name} team directly.
          </DialogDescription>
        </DialogHeader>
        {contact && (contact.phone || contact.instagram || contact.address) ? (
          <ul className="flex flex-col gap-2 text-sm">
            {contact.phone ? (
              <li className="flex items-center gap-2">
                <Phone className="text-muted-foreground size-3.5" />
                <a
                  href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                  className="font-medium hover:underline"
                >
                  {contact.phone}
                </a>
              </li>
            ) : null}
            {contact.instagram ? (
              <li className="flex items-center gap-2">
                <AtSign className="text-muted-foreground size-3.5" />
                <span className="font-medium">{contact.instagram}</span>
              </li>
            ) : null}
            {contact.address ? (
              <li className="flex items-center gap-2">
                <MapPin className="text-muted-foreground size-3.5" />
                <span className="text-muted-foreground">{contact.address}</span>
              </li>
            ) : null}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">
            Reach out to {tenant.brand.name} support — they'll sort it out for
            you.
          </p>
        )}
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Got it</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function CancelDialog({
  open,
  onOpenChange,
  onConfirm,
  tenant,
  customer,
  pkg,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  tenant: Tenant
  customer: Customer
  pkg: Package
}) {
  const { cancellationFeePercent } = getPolicy(tenant)
  const breakdown = React.useMemo(
    () => computeRefund(customer, pkg, cancellationFeePercent),
    [customer, pkg, cancellationFeePercent]
  )
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="gap-2">
          <DialogTitle>Cancel your plan?</DialogTitle>
          <DialogDescription>
            Your {pkg.name} cycle ends immediately. {tenant.brand.name} refunds
            the unused portion minus a small cancellation fee.
          </DialogDescription>
        </DialogHeader>
        <dl className="border-border/60 flex flex-col gap-2 rounded-lg border p-3 text-sm">
          <Row
            label="Used"
            value={`${breakdown.daysElapsed} of ${breakdown.packageDays} days`}
          />
          <Row
            label="Refundable remainder"
            value={formatPrice(breakdown.refundableRemainder, tenant)}
          />
          <Row
            label={`Cancellation fee (${breakdown.feePercent}%)`}
            value={`-${formatPrice(breakdown.deduction, tenant)}`}
            muted
          />
          <div className="border-border/60 border-t pt-2">
            <Row
              label="Refund total"
              value={formatPrice(breakdown.refund, tenant)}
              strong
            />
          </div>
        </dl>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Keep my plan
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Cancel and refund {formatPrice(breakdown.refund, tenant)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Row({
  label,
  value,
  muted,
  strong,
}: {
  label: string
  value: string
  muted?: boolean
  strong?: boolean
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt
        className={cn(
          "text-sm",
          muted ? "text-muted-foreground" : "text-foreground",
          strong && "font-medium"
        )}
      >
        {label}
      </dt>
      <dd
        className={cn(
          "tabular-nums",
          muted ? "text-muted-foreground" : "text-foreground",
          strong ? "text-base font-semibold" : "text-sm"
        )}
      >
        {value}
      </dd>
    </div>
  )
}
