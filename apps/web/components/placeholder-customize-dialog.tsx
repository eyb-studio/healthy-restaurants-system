"use client"

import * as React from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"

import type { Currency, Tenant } from "@/lib/tenants/types"
import type { PlaceholderOverrides } from "@/lib/tenants/placeholder-overrides"

const CURRENCIES: Currency[] = ["USD", "AED", "EUR", "GBP"]

const PRESETS = [
  "#16A34A",
  "#0F0F0F",
  "#0F766E",
  "#C2410C",
  "#1F6FEB",
  "#9333EA",
  "#E11D2E",
  "#CA8A04",
]

export function PlaceholderCustomizeDialog({
  open,
  onOpenChange,
  base,
  overrides,
  onApply,
  onReset,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  base: Tenant
  overrides: PlaceholderOverrides
  onApply: (next: PlaceholderOverrides) => void
  onReset: () => void
}) {
  const [draft, setDraft] = React.useState<PlaceholderOverrides>(overrides)

  React.useEffect(() => {
    if (open) setDraft(overrides)
  }, [open, overrides])

  const accent = draft.accentColor ?? base.brand.accentColor
  const currency = draft.currency ?? base.currency

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onApply(draft)
    onOpenChange(false)
  }

  function update<K extends keyof PlaceholderOverrides>(
    key: K,
    value: PlaceholderOverrides[K]
  ) {
    setDraft((d) => ({ ...d, [key]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Customize this demo</DialogTitle>
          <DialogDescription>
            Change the name, color, and logo to match the restaurant you're
            pitching. Saved to this browser only.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
          id="customize-form"
        >
          <Field
            label="Restaurant name"
            value={draft.name ?? ""}
            placeholder={base.brand.name}
            onChange={(v) => update("name", v)}
          />
          <Field
            label="Tagline"
            value={draft.tagline ?? ""}
            placeholder={base.brand.tagline}
            onChange={(v) => update("tagline", v)}
          />

          <div className="flex flex-col gap-2">
            <label className="text-muted-foreground text-xs font-medium">
              Accent color
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => update("accentColor", hex)}
                  aria-label={hex}
                  aria-pressed={accent.toLowerCase() === hex.toLowerCase()}
                  className="size-7 rounded-full border border-border ring-offset-background transition-transform hover:scale-110 aria-pressed:ring-2 aria-pressed:ring-foreground/40 aria-pressed:ring-offset-2"
                  style={{ background: hex }}
                />
              ))}
              <label className="border-border bg-background flex items-center gap-2 rounded-md border px-2 py-1 text-xs">
                <span className="text-muted-foreground">Custom</span>
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => update("accentColor", e.target.value)}
                  className="size-5 cursor-pointer rounded border-0 bg-transparent p-0"
                />
              </label>
            </div>
          </div>

          <Field
            label="Logo URL (optional)"
            value={draft.logoUrl ?? ""}
            placeholder="https://..."
            onChange={(v) => update("logoUrl", v)}
          />
          <Field
            label="Hero image URL (optional)"
            value={draft.heroImageUrl ?? ""}
            placeholder={base.brand.heroImageUrl}
            onChange={(v) => update("heroImageUrl", v)}
          />

          <div className="flex flex-col gap-2">
            <label className="text-muted-foreground text-xs font-medium">
              Currency
            </label>
            <div className="flex flex-wrap gap-2">
              {CURRENCIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => update("currency", c)}
                  aria-pressed={currency === c}
                  className="border-border rounded-md border px-3 py-1 text-xs font-medium transition-colors aria-pressed:bg-foreground aria-pressed:text-background"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </form>

        <DialogFooter className="sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              onReset()
              setDraft({})
            }}
          >
            Reset
          </Button>
          <Button type="submit" form="customize-form">
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Field({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string
  value: string
  placeholder?: string
  onChange: (v: string) => void
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-background placeholder:text-muted-foreground/60 focus-visible:border-foreground/40 focus-visible:ring-foreground/20 w-full rounded-lg border border-border px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2"
      />
    </label>
  )
}
