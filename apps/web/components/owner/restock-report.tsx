"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  Check,
  Copy,
  MessageCircle,
  Phone,
  Printer,
  Send,
  TrendingUp,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { formatPrice } from "@/lib/format"
import {
  type IngredientConsumption,
  type RestockMode,
  type SupplierRestock,
  buildRestockReport,
  formatQty,
} from "@/lib/restock"
import type { Tenant } from "@/lib/tenants/types"

type ModeKey = "low-stock" | "forecast"

export function RestockReport({
  tenant,
  monthlyConsumption,
}: {
  tenant: Tenant
  monthlyConsumption: IngredientConsumption[]
}) {
  const [mode, setMode] = React.useState<ModeKey>("low-stock")
  const [sent, setSent] = React.useState<Set<string>>(new Set())

  const reportMode: RestockMode =
    mode === "low-stock"
      ? { kind: "low-stock" }
      : { kind: "forecast", days: 30, consumption: monthlyConsumption }

  const report = React.useMemo(
    () =>
      buildRestockReport(tenant.ingredients, tenant.suppliers, reportMode),
    [tenant.ingredients, tenant.suppliers, reportMode]
  )

  const grandTotal = report.reduce((s, r) => s + r.total, 0)
  const unsentReport = report.filter((r) => !sent.has(r.supplier.id))
  const unsentTotal = unsentReport.reduce((s, r) => s + r.total, 0)

  return (
    <>
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 14mm; }
          .restock-toolbar, .restock-print-hide { display: none !important; }
          .restock-supplier { page-break-inside: avoid; }
        }
      `}</style>

      <div className="restock-toolbar flex flex-wrap items-center justify-between gap-3">
        <ModeTabs mode={mode} onChange={setMode} />
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            disabled={report.length === 0}
          >
            <Printer className="size-3.5" data-icon="inline-start" />
            Print PDF
          </Button>
        </div>
      </div>

      {report.length === 0 ? (
        <div className="border-border/60 flex flex-col items-center gap-2 rounded-2xl border border-dashed py-16 text-center">
          <Check className="text-muted-foreground size-6" />
          <p className="text-base font-medium tracking-tight">
            {mode === "low-stock"
              ? "Everything's above the reorder line."
              : "No consumption forecast — schedule meals first."}
          </p>
          <p className="text-muted-foreground text-sm">
            {mode === "low-stock"
              ? "Nothing to order right now. Switch to forecast for the 30-day view."
              : "Add scheduled meals on the kitchen view and the forecast will fill in."}
          </p>
        </div>
      ) : (
        <>
          <div className="restock-print-hide bg-muted/40 border-border/60 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm">
            <span className="text-muted-foreground">
              {mode === "low-stock"
                ? "Restocking everything below its reorder point back up to par."
                : "Projecting consumption for the next 30 days across all active customers."}
            </span>
            <span className="tabular-nums">
              <span className="text-muted-foreground">
                {unsentReport.length} of {report.length} pending · total{" "}
              </span>
              <span className="text-foreground font-medium">
                {formatPrice(unsentTotal, tenant)}
              </span>
              {sent.size > 0 ? (
                <span className="text-muted-foreground">
                  {" "}
                  / {formatPrice(grandTotal, tenant)} all
                </span>
              ) : null}
            </span>
          </div>

          <ol className="flex flex-col gap-4">
            {report.map((entry) => (
              <SupplierCard
                key={entry.supplier.id}
                entry={entry}
                tenant={tenant}
                mode={mode}
                sent={sent.has(entry.supplier.id)}
                onMarkSent={() =>
                  setSent((prev) => {
                    const next = new Set(prev)
                    if (next.has(entry.supplier.id)) {
                      next.delete(entry.supplier.id)
                    } else {
                      next.add(entry.supplier.id)
                    }
                    return next
                  })
                }
              />
            ))}
          </ol>
        </>
      )}

      <p className="restock-print-hide text-muted-foreground text-xs">
        Need to fix a number? Edit ingredient stock on the{" "}
        <Link
          href={`/${tenant.id}/suppliers`}
          className="underline-offset-2 hover:underline"
        >
          Suppliers page
        </Link>
        .
      </p>
    </>
  )
}

function ModeTabs({
  mode,
  onChange,
}: {
  mode: ModeKey
  onChange: (next: ModeKey) => void
}) {
  return (
    <div
      role="tablist"
      aria-label="Restock mode"
      className="border-border bg-muted/30 inline-flex overflow-hidden rounded-full border p-0.5 text-sm"
    >
      <ModeTab
        active={mode === "low-stock"}
        onClick={() => onChange("low-stock")}
        icon={<AlertTriangle className="size-3.5" />}
        label="Low stock"
      />
      <ModeTab
        active={mode === "forecast"}
        onClick={() => onChange("forecast")}
        icon={<TrendingUp className="size-3.5" />}
        label="Next 30 days"
      />
    </div>
  )
}

function ModeTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors",
        active
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      {icon}
      {label}
    </button>
  )
}

function SupplierCard({
  entry,
  tenant,
  mode,
  sent,
  onMarkSent,
}: {
  entry: SupplierRestock
  tenant: Tenant
  mode: ModeKey
  sent: boolean
  onMarkSent: () => void
}) {
  const [copied, setCopied] = React.useState(false)

  const messageBody = React.useMemo(() => buildWhatsAppMessage(entry, tenant, mode), [
    entry,
    tenant,
    mode,
  ])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageBody)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // navigator.clipboard isn't available in some test browsers.
    }
  }

  const phone = extractPhone(entry.supplier.contact)
  const waUrl = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(messageBody)}`
    : null

  return (
    <li
      className={cn(
        cardVariants({ variant: "elevated" }),
        "restock-supplier flex min-w-0 flex-col",
        sent && "opacity-70"
      )}
    >
      <header className="border-border/60 flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-base font-medium tracking-tight">
            {entry.supplier.name}
          </p>
          {entry.supplier.contact ? (
            <p className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
              <Phone className="size-3" />
              {entry.supplier.contact}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-foreground text-xl font-medium tabular-nums">
            {formatPrice(entry.total, tenant)}
          </span>
          <span className="text-muted-foreground text-[10px] tracking-wider uppercase">
            {entry.lines.length} item{entry.lines.length === 1 ? "" : "s"}
          </span>
        </div>
      </header>

      <ul className="divide-border/60 flex flex-col divide-y">
        {entry.lines.map((line) => (
          <li
            key={line.ingredient.id}
            className="grid grid-cols-[1fr_auto_auto] items-center gap-3 px-5 py-2.5"
          >
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium tracking-tight">
                {line.ingredient.name}
              </span>
              {line.reason === "low-stock" ? (
                <span className="text-muted-foreground text-[11px]">
                  on hand{" "}
                  {formatQty(
                    line.ingredient.stockQty ?? 0,
                    line.ingredient.unit
                  )}{" "}
                  · reorder at{" "}
                  {formatQty(
                    line.ingredient.reorderAt ?? 0,
                    line.ingredient.unit
                  )}
                </span>
              ) : (
                <span className="text-muted-foreground text-[11px]">
                  projected for 30 days
                </span>
              )}
            </div>
            <span className="text-foreground shrink-0 text-sm font-medium tabular-nums">
              {formatQty(line.qty, line.ingredient.unit)}
            </span>
            <span className="text-muted-foreground shrink-0 w-20 text-right text-sm tabular-nums">
              {formatPrice(line.cost, tenant)}
            </span>
          </li>
        ))}
      </ul>

      <footer className="restock-print-hide border-border/60 flex flex-wrap items-center justify-between gap-2 border-t bg-muted/20 px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <Check className="size-3.5" data-icon="inline-start" />
                Copied
              </>
            ) : (
              <>
                <Copy className="size-3.5" data-icon="inline-start" />
                Copy order
              </>
            )}
          </Button>
          {waUrl ? (
            <Button asChild variant="outline" size="sm">
              <a href={waUrl} target="_blank" rel="noreferrer">
                <MessageCircle className="size-3.5" data-icon="inline-start" />
                WhatsApp
              </a>
            </Button>
          ) : null}
        </div>
        <Button
          type="button"
          size="sm"
          variant={sent ? "outline" : "default"}
          onClick={onMarkSent}
        >
          {sent ? (
            <>
              <Check className="size-3.5" data-icon="inline-start" />
              Sent · undo
            </>
          ) : (
            <>
              <Send className="size-3.5" data-icon="inline-start" />
              Mark as sent
            </>
          )}
        </Button>
      </footer>
    </li>
  )
}

function buildWhatsAppMessage(
  entry: SupplierRestock,
  tenant: Tenant,
  mode: ModeKey
): string {
  const header =
    mode === "low-stock"
      ? `Hi ${entry.supplier.name}, restock order from ${tenant.brand.name}:`
      : `Hi ${entry.supplier.name}, advance order from ${tenant.brand.name} for the next 30 days:`
  const lines = entry.lines
    .map(
      (l, i) =>
        `${i + 1}. ${l.ingredient.name} — ${formatQty(l.qty, l.ingredient.unit)}`
    )
    .join("\n")
  const total = `Estimated total: ${formatPrice(entry.total, tenant)}`
  const sign = tenant.contact?.phone
    ? `\n\nThanks,\n${tenant.brand.name}\n${tenant.contact.phone}`
    : `\n\nThanks,\n${tenant.brand.name}`
  return `${header}\n\n${lines}\n\n${total}${sign}`
}

/**
 * Pull a WhatsApp-friendly phone number out of the supplier `contact`
 * free-text field. Returns digits-only (e.g. "971505550142") or `null`.
 */
function extractPhone(contact: string | undefined): string | null {
  if (!contact) return null
  const match = contact.match(/\+?\d[\d\s-]{6,}/)
  if (!match) return null
  const digits = match[0].replace(/[^\d]/g, "")
  return digits.length >= 8 ? digits : null
}
