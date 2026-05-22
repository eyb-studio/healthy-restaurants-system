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
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"

import type { MealSlot, Package } from "@/lib/tenants/types"
import { newPackageId } from "@/lib/tenants/content-overrides"

type Mode = { kind: "edit"; pkg: Package } | { kind: "create" }

const EMPTY_DRAFT = {
  name: "",
  durationDays: 7,
  mealsPerDay: 2,
  includesSnack: true,
  priceOneTime: 0,
  priceSubscription: 0,
  badge: "",
  customMacro: false,
}

type Draft = typeof EMPTY_DRAFT

export function PackageEditDialog({
  open,
  onOpenChange,
  mode,
  normalSlotsTaken,
  customSlotsTaken,
  maxNormal,
  maxCustom,
  onSave,
  onDelete,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: Mode | null
  /** How many non-custom packages already exist (including the one being edited). */
  normalSlotsTaken: number
  /** How many custom-macro packages already exist (including the one being edited). */
  customSlotsTaken: number
  maxNormal: number
  maxCustom: number
  onSave: (pkg: Package) => void
  onDelete?: (id: string) => void
}) {
  const [draft, setDraft] = React.useState<Draft>(EMPTY_DRAFT)
  const [originalId, setOriginalId] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (!open || !mode) return
    if (mode.kind === "edit") {
      setDraft({
        name: mode.pkg.name,
        durationDays: mode.pkg.durationDays,
        mealsPerDay: mode.pkg.mealsPerDay,
        includesSnack: mode.pkg.includesSnack,
        priceOneTime: mode.pkg.priceOneTime,
        priceSubscription: mode.pkg.priceSubscription,
        badge: mode.pkg.badge ?? "",
        customMacro: Boolean(mode.pkg.customMacro),
      })
      setOriginalId(mode.pkg.id)
    } else {
      // For new packages, force the customMacro side if it's the only one
      // still available (e.g. all 5 normal slots are taken but a custom
      // slot is free → start with customMacro on).
      const normalAvailable = normalSlotsTaken < maxNormal
      const customAvailable = customSlotsTaken < maxCustom
      const forcedCustom = !normalAvailable && customAvailable
      setDraft({ ...EMPTY_DRAFT, customMacro: forcedCustom })
      setOriginalId(null)
    }
  }, [open, mode, normalSlotsTaken, customSlotsTaken, maxNormal, maxCustom])

  if (!mode) return null
  const isCreate = mode.kind === "create"

  // Whether the customMacro checkbox can flip each way given the cap.
  // Editing an existing pkg "owns" its slot, so staying put is always fine.
  const wasCustom = mode.kind === "edit" && Boolean(mode.pkg.customMacro)
  const wasNormal = mode.kind === "edit" && !mode.pkg.customMacro
  const canBeCustom = wasCustom || customSlotsTaken < maxCustom
  const canBeNormal = wasNormal || normalSlotsTaken < maxNormal
  const customMacroLocked =
    (draft.customMacro && !canBeNormal) ||
    (!draft.customMacro && !canBeCustom)
  const lockReason = !canBeCustom
    ? `You already have the maximum ${maxCustom} custom-macro package${maxCustom === 1 ? "" : "s"}.`
    : !canBeNormal
      ? `You already have the maximum ${maxNormal} regular packages.`
      : null

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const name = draft.name.trim()
    if (!name) return

    // Belt-and-braces: refuse to save if the chosen kind doesn't fit the cap.
    if (draft.customMacro && !canBeCustom) return
    if (!draft.customMacro && !canBeNormal) return

    const slots: MealSlot[] = []
    if (draft.mealsPerDay >= 3) slots.push("breakfast")
    slots.push("lunch")
    if (draft.mealsPerDay >= 2) slots.push("dinner")
    if (draft.includesSnack) slots.push("snack")

    const mealsCount = draft.mealsPerDay + (draft.includesSnack ? 1 : 0)
    const totalMeals = draft.durationDays * mealsCount

    const id = isCreate ? newPackageId(name) : originalId!

    const pkg: Package = {
      id,
      name,
      durationDays: draft.durationDays,
      mealsPerDay: draft.mealsPerDay,
      includesSnack: draft.includesSnack,
      mealSlots: slots,
      totalMeals,
      priceOneTime: draft.priceOneTime,
      priceSubscription: draft.priceSubscription,
      badge: draft.badge.trim() || undefined,
      customMacro: draft.customMacro || undefined,
    }

    onSave(pkg)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isCreate ? "Add package" : "Edit package"}</DialogTitle>
          <DialogDescription>
            Customers see these on the landing page and pick one in Step 1 of
            the order journey. The meal plan itself is edited on its own page.
          </DialogDescription>
        </DialogHeader>

        <form
          id="package-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              id="pkg-name"
              label="Name"
              value={draft.name}
              onChange={(v) => update("name", v)}
              placeholder="Balance — 20 day"
            />
            <Field
              id="pkg-badge"
              label="Badge (optional)"
              value={draft.badge}
              onChange={(v) => update("badge", v)}
              placeholder="Most popular"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumberField
              id="pkg-duration"
              label="Duration (days)"
              value={draft.durationDays}
              onChange={(v) => update("durationDays", Math.max(1, v))}
            />
            <NumberField
              id="pkg-meals"
              label="Meals per day"
              value={draft.mealsPerDay}
              onChange={(v) =>
                update("mealsPerDay", Math.max(1, Math.min(4, v)))
              }
            />
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pkg-snack">Includes snack</Label>
              <Button
                id="pkg-snack"
                type="button"
                variant="outline"
                onClick={() => update("includesSnack", !draft.includesSnack)}
                aria-pressed={draft.includesSnack}
                className="justify-center aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {draft.includesSnack ? "Yes" : "No"}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumberField
              id="pkg-price-sub"
              label="Subscribe price"
              value={draft.priceSubscription}
              onChange={(v) => update("priceSubscription", Math.max(0, v))}
            />
            <NumberField
              id="pkg-price-one"
              label="One-time price"
              value={draft.priceOneTime}
              onChange={(v) => update("priceOneTime", Math.max(0, v))}
            />
          </div>

          <label
            className={`border-border/60 flex items-start gap-3 rounded-lg border p-3 text-sm transition-colors ${customMacroLocked ? "cursor-not-allowed opacity-70" : "hover:bg-muted/30 cursor-pointer"}`}
          >
            <input
              type="checkbox"
              checked={draft.customMacro}
              disabled={customMacroLocked}
              onChange={(e) => update("customMacro", e.target.checked)}
              className="border-input mt-0.5 size-4 rounded"
            />
            <span className="flex flex-col gap-0.5">
              <span className="font-medium">Custom macro plan</span>
              <span className="text-muted-foreground text-xs">
                Order flow inserts a Macros step so each customer captures
                targets. The plan editor switches to slot-pool mode and the
                kitchen auto-picks per customer based on their macros.
              </span>
              {lockReason ? (
                <span className="text-muted-foreground mt-1 text-[11px] italic">
                  {lockReason}
                </span>
              ) : null}
            </span>
          </label>
        </form>

        <DialogFooter className="sm:justify-between">
          {!isCreate && onDelete ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                if (originalId) onDelete(originalId)
                onOpenChange(false)
              }}
            >
              Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" form="package-form">
              {isCreate ? "Add package" : "Save"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  )
}

function NumberField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10)
          onChange(Number.isFinite(n) ? n : 0)
        }}
        className="tabular-nums"
      />
    </div>
  )
}
