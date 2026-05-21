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
import { cn } from "@workspace/ui/lib/utils"

import { formatPrice } from "@/lib/format"
import type { Customer, Package, Tenant } from "@/lib/tenants/types"

import { addDays, formatShortDate } from "./utils"
import type { SubscriptionStatus } from "./utils"

export function CurrentPlanSection({
  tenant,
  customer,
  pkg,
  status,
  skipped,
  onStatusChange,
  onSkippedChange,
}: {
  tenant: Tenant
  customer: Customer
  pkg: Package
  status: SubscriptionStatus
  skipped: boolean
  onStatusChange: (s: SubscriptionStatus) => void
  onSkippedChange: (v: boolean) => void
}) {
  const [confirmingCancel, setConfirmingCancel] = React.useState(false)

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

      {customer.allergens.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <Sparkles className="text-muted-foreground size-3" />
          <span className="text-muted-foreground text-xs">
            We honor your allergens:
          </span>
          {customer.allergens.map((a) => (
            <span
              key={a}
              className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs capitalize"
            >
              No {a}
            </span>
          ))}
        </div>
      ) : null}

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
              Plan is no longer active. Restart any time.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" asChild>
                <Link href={`/${tenant.id}/order`}>Start a new plan</Link>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onStatusChange("active")}
              >
                Reactivate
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
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onStatusChange("paused")}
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
          pkg={pkg}
          onOpenChange={setConfirmingCancel}
          onConfirm={() => {
            onStatusChange("cancelled")
            setConfirmingCancel(false)
          }}
        />
      )}
    </div>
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
  pkg,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  tenant: Tenant
  pkg: Package
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="gap-2">
          <DialogTitle>Cancel your plan?</DialogTitle>
          <DialogDescription>
            Your remaining {pkg.name} deliveries still arrive, then your
            subscription with {tenant.brand.name} ends. You can reactivate any
            time.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Keep my plan
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Cancel anyway
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
