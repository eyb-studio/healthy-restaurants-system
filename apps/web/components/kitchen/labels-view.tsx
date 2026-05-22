"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  CalendarDays,
  IdCard,
  Printer,
  RotateCcw,
  Tag,
  UserRound,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

import { PanelToggle } from "@/components/panel-toggle"
import type { Customer, Tenant } from "@/lib/tenants/types"

import { LabelCard } from "./label-card"
import type { Label, LabelDisplayMode } from "./utils"

type CustomerGroup = {
  customer: Customer
  /** Customer's own portal preference, if set. */
  customerPref: LabelDisplayMode | null
  /** Resolved mode if no force/override is in effect (= customerPref ?? tenantDefault). */
  baseMode: LabelDisplayMode
  labels: Label[]
}

export function LabelsView({
  tenant,
  labels,
  date,
  tenantDefault,
  forceMode,
  scopedMealName,
}: {
  tenant: Tenant
  labels: Label[]
  date: string
  /** Tenant baseline used when a customer has no preference. */
  tenantDefault: LabelDisplayMode
  /** When set, overrides every per-customer preference and session flip. */
  forceMode: LabelDisplayMode | null
  scopedMealName?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const updateParam = React.useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value === null) params.delete(key)
      else params.set(key, value)
      const qs = params.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [pathname, router, searchParams]
  )

  // Per-customer override applied just for this print run. Resets on refresh.
  const [overrides, setOverrides] = React.useState<
    Record<string, LabelDisplayMode>
  >({})

  const setOverride = React.useCallback(
    (customerId: string, mode: LabelDisplayMode) => {
      setOverrides((prev) => ({ ...prev, [customerId]: mode }))
    },
    []
  )

  const clearOverride = React.useCallback((customerId: string) => {
    setOverrides((prev) => {
      if (!(customerId in prev)) return prev
      const next = { ...prev }
      delete next[customerId]
      return next
    })
  }, [])

  // Build customer groups, preserving the prep ordering of labels (which is
  // meal-quantity-desc, then customer name).
  const groups = React.useMemo<CustomerGroup[]>(() => {
    const byId = new Map<string, CustomerGroup>()
    for (const label of labels) {
      const id = label.customer.id
      let group = byId.get(id)
      if (!group) {
        group = {
          customer: label.customer,
          customerPref: label.customer.showLabelAs ?? null,
          baseMode: label.displayMode,
          labels: [],
        }
        byId.set(id, group)
      }
      group.labels.push(label)
    }
    return Array.from(byId.values()).sort((a, b) =>
      a.customer.name.localeCompare(b.customer.name)
    )
  }, [labels])

  const resolveMode = React.useCallback(
    (group: CustomerGroup): LabelDisplayMode =>
      forceMode ?? overrides[group.customer.id] ?? group.baseMode,
    [forceMode, overrides]
  )

  const sessionOverrideCount = Object.keys(overrides).length

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <style>{`
        @media print {
          /* One label per page on small sticker stock. Sized to fit the
             customer name, meal, note, macros, and allergen pills without
             clipping. */
          @page {
            size: 100mm 80mm;
            margin: 3mm;
          }
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background: white !important;
          }
          /* Flatten customer grouping for the printer. */
          .customer-section-header { display: none !important; }
          .customer-section { display: contents !important; }
          .labels-grid { display: block !important; }
          .labels-grid > li {
            page-break-after: always;
            break-after: page;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .labels-grid > li:last-child {
            page-break-after: auto;
            break-after: auto;
          }
          .label-card {
            width: 94mm;
            min-height: 74mm;
            box-sizing: border-box;
            border-radius: 4px;
          }
        }
      `}</style>

      <header className="border-border/60 sticky top-0 z-30 border-b backdrop-blur-md print:hidden">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-3 md:px-10">
          <Link
            href={`/${tenant.id}/kitchen`}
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
            <span className="font-medium tracking-tight">Kitchen labels</span>
          </Link>

          <div className="flex items-center gap-3">
            <PanelToggle />
            <Button
              onClick={() => window.print()}
              disabled={labels.length === 0}
            >
              <Printer className="size-3.5" data-icon="inline-start" />
              Print {labels.length} {labels.length === 1 ? "label" : "labels"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8 md:px-10 print:max-w-none print:gap-3 print:px-0 print:py-0">
        <section className="flex flex-col gap-2 print:hidden">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
            {tenant.brand.name} · Kitchen labels
            {scopedMealName ? ` · ${scopedMealName} only` : null}
          </p>
          <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
            {labels.length} label{labels.length === 1 ? "" : "s"} ·{" "}
            {groups.length} customer{groups.length === 1 ? "" : "s"}
          </h1>
          <p className="text-muted-foreground inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <CalendarDays className="size-3.5 shrink-0" />
            <span>
              Delivery on{" "}
              <span className="text-foreground font-medium">
                {formatDateLong(date, tenant.locale)}
              </span>
            </span>
            <RelativeDayPill iso={date} />
          </p>
          {scopedMealName ? (
            <p className="text-muted-foreground text-xs">
              Filtered to{" "}
              <strong className="text-foreground">{scopedMealName}</strong>.{" "}
              <Link
                href={`/${tenant.id}/kitchen/labels?date=${date}${forceMode ? `&as=${forceMode}` : ""}`}
                className="underline-offset-2 hover:underline"
              >
                Show all labels
              </Link>
            </p>
          ) : null}
        </section>

        <section className="grid gap-3 sm:grid-cols-2 print:hidden">
          <ToolbarCard
            icon={<CalendarDays className="size-3.5" />}
            label="Delivery date"
          >
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={date}
                onChange={(e) => updateParam("date", e.target.value)}
                aria-label="Delivery date"
                className="border-border bg-background focus-visible:ring-ring h-9 flex-1 rounded-md border px-3 text-sm tabular-nums focus-visible:ring-2 focus-visible:outline-none"
              />
              <div className="flex shrink-0 gap-1">
                <QuickDateButton
                  label="Today"
                  active={date === isoToday()}
                  onClick={() => updateParam("date", isoToday())}
                />
                <QuickDateButton
                  label="Tomorrow"
                  active={date === isoTomorrow()}
                  onClick={() => updateParam("date", isoTomorrow())}
                />
              </div>
            </div>
            <p className="text-muted-foreground text-[11px]">
              Pick the day this batch of labels is for.
            </p>
          </ToolbarCard>

          <ToolbarCard
            icon={<Tag className="size-3.5" />}
            label="Label by"
          >
            <div
              role="radiogroup"
              aria-label="Force all labels to a single mode"
              className="border-border bg-background flex h-9 overflow-hidden rounded-md border"
            >
              <ModeButton
                active={forceMode === null}
                onClick={() => updateParam("as", null)}
                label="Auto"
              />
              <ModeButton
                active={forceMode === "name"}
                onClick={() => updateParam("as", "name")}
                icon={<UserRound className="size-3.5" />}
                label="Name"
              />
              <ModeButton
                active={forceMode === "id"}
                onClick={() => updateParam("as", "id")}
                icon={<IdCard className="size-3.5" />}
                label="ID"
              />
            </div>
            <p className="text-muted-foreground text-[11px]">
              {forceMode
                ? `Forcing every label to ${forceMode === "id" ? "customer ID" : "customer name"} — per-customer flips ignored.`
                : `Defaults to ${tenantDefault === "id" ? "ID" : "name"}; flip per customer below.`}
            </p>
          </ToolbarCard>
        </section>

        {sessionOverrideCount > 0 && !forceMode ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-2 text-sm print:hidden">
            <p className="inline-flex items-center gap-2 text-amber-800 dark:text-amber-200">
              <RotateCcw className="size-3.5" />
              <span>
                <span className="font-medium tabular-nums">
                  {sessionOverrideCount}
                </span>{" "}
                manual{" "}
                {sessionOverrideCount === 1 ? "flip" : "flips"} this run
              </span>
            </p>
            <button
              type="button"
              onClick={() => setOverrides({})}
              className="text-amber-800 hover:underline dark:text-amber-200 text-xs underline-offset-2"
            >
              Reset all
            </button>
          </div>
        ) : null}

        {labels.length === 0 ? (
          <div className="border-border/60 flex flex-col items-center gap-2 rounded-2xl border border-dashed py-16 text-center">
            <Printer className="text-muted-foreground size-6" />
            <p className="text-base font-medium tracking-tight">
              Nothing to print for this date.
            </p>
            <p className="text-muted-foreground text-sm">
              No active customers need labels on {date}.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-5 print:gap-0">
            {groups.map((group) => {
              const mode = resolveMode(group)
              const hasSessionOverride = group.customer.id in overrides
              return (
                <CustomerSection
                  key={group.customer.id}
                  tenant={tenant}
                  group={group}
                  resolvedMode={mode}
                  tenantDefault={tenantDefault}
                  forceActive={forceMode !== null}
                  hasSessionOverride={hasSessionOverride}
                  onSetMode={(m) => setOverride(group.customer.id, m)}
                  onClear={() => clearOverride(group.customer.id)}
                />
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

function CustomerSection({
  tenant,
  group,
  resolvedMode,
  tenantDefault,
  forceActive,
  hasSessionOverride,
  onSetMode,
  onClear,
}: {
  tenant: Tenant
  group: CustomerGroup
  resolvedMode: LabelDisplayMode
  tenantDefault: LabelDisplayMode
  forceActive: boolean
  hasSessionOverride: boolean
  onSetMode: (mode: LabelDisplayMode) => void
  onClear: () => void
}) {
  const customer = group.customer
  const sourceLabel = forceActive
    ? "Overridden by top toggle"
    : hasSessionOverride
      ? "Manual flip"
      : group.customerPref
        ? "Customer preference"
        : `Tenant default (${tenantDefault === "id" ? "ID" : "name"})`

  return (
    <section className="customer-section flex flex-col gap-3">
      <header className="customer-section-header border-border/60 bg-muted/30 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-sm font-medium tracking-tight">
            {customer.name}
          </p>
          <p className="text-muted-foreground inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] tracking-wider uppercase">
            <span className="font-mono">{customer.id}</span>
            <span aria-hidden>·</span>
            <span>
              {group.labels.length}{" "}
              {group.labels.length === 1 ? "label" : "labels"}
            </span>
            <span aria-hidden>·</span>
            <span className="normal-case tracking-normal">{sourceLabel}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div
            role="radiogroup"
            aria-label={`Label identifier for ${customer.name}`}
            className={cn(
              "border-border bg-background inline-flex h-8 overflow-hidden rounded-full border",
              forceActive && "opacity-50"
            )}
          >
            <CustomerToggleButton
              active={resolvedMode === "name"}
              disabled={forceActive}
              onClick={() => onSetMode("name")}
              label="Name"
            />
            <CustomerToggleButton
              active={resolvedMode === "id"}
              disabled={forceActive}
              onClick={() => onSetMode("id")}
              label="ID"
            />
          </div>
          {hasSessionOverride && !forceActive ? (
            <button
              type="button"
              onClick={onClear}
              title="Reset to customer default"
              aria-label="Reset to customer default"
              className="text-muted-foreground hover:text-foreground inline-flex size-8 items-center justify-center rounded-full transition-colors"
            >
              <RotateCcw className="size-3.5" />
            </button>
          ) : null}
        </div>
      </header>

      <ol className="labels-grid grid grid-cols-1 gap-3 sm:grid-cols-2">
        {group.labels.map((label) => (
          <li key={label.id}>
            <LabelCard
              label={label}
              tenant={tenant}
              effectiveDisplayMode={resolvedMode}
            />
          </li>
        ))}
      </ol>
    </section>
  )
}

function CustomerToggleButton({
  active,
  disabled,
  onClick,
  label,
}: {
  active: boolean
  disabled?: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "px-2.5 py-1 text-[11px] font-medium tracking-wide transition-colors",
        active
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:text-foreground hover:bg-muted",
        disabled && "cursor-not-allowed"
      )}
    >
      {label}
    </button>
  )
}

function ModeButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon?: React.ReactNode
  label: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "inline-flex flex-1 items-center justify-center gap-1.5 px-3 text-sm font-medium transition-colors",
        active
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      )}
    >
      {icon}
      {label}
    </button>
  )
}

function ToolbarCard({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="border-border/60 flex flex-col gap-2 rounded-2xl border p-4">
      <p className="text-muted-foreground inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.18em] uppercase">
        {icon}
        {label}
      </p>
      {children}
    </div>
  )
}

function QuickDateButton({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "border-border h-9 rounded-md border px-2.5 text-xs font-medium transition-colors",
        active
          ? "bg-foreground text-background border-foreground"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      )}
    >
      {label}
    </button>
  )
}

function RelativeDayPill({ iso }: { iso: string }) {
  if (iso === isoToday()) {
    return (
      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase text-emerald-700 dark:text-emerald-300">
        Today
      </span>
    )
  }
  if (iso === isoTomorrow()) {
    return (
      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase text-amber-700 dark:text-amber-300">
        Tomorrow
      </span>
    )
  }
  return null
}

function formatDateLong(iso: string, locale: string): string {
  const d = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

function isoToday(): string {
  return new Date().toISOString().slice(0, 10)
}

function isoTomorrow(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().slice(0, 10)
}
