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

import type { MealItem, MealSlot, Package } from "@/lib/tenants/types"
import {
  buildPlanMenuFor,
  newPackageId,
} from "@/lib/tenants/content-overrides"

type Mode = { kind: "edit"; pkg: Package } | { kind: "create" }

const EMPTY_DRAFT = {
  name: "",
  durationDays: 7,
  mealsPerDay: 2,
  includesSnack: true,
  priceOneTime: 0,
  priceSubscription: 0,
  badge: "",
}

type Draft = typeof EMPTY_DRAFT

export function PackageEditDialog({
  open,
  onOpenChange,
  mode,
  menu,
  onSave,
  onDelete,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: Mode | null
  menu: MealItem[]
  onSave: (pkg: Package) => void
  onDelete?: (id: string) => void
}) {
  const [draft, setDraft] = React.useState<Draft>(EMPTY_DRAFT)
  const [originalId, setOriginalId] = React.useState<string | null>(null)
  const [originalPlanMenu, setOriginalPlanMenu] = React.useState<
    Package["planMenu"] | null
  >(null)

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
      })
      setOriginalId(mode.pkg.id)
      setOriginalPlanMenu(mode.pkg.planMenu)
    } else {
      setDraft(EMPTY_DRAFT)
      setOriginalId(null)
      setOriginalPlanMenu(null)
    }
  }, [open, mode])

  if (!mode) return null
  const isCreate = mode.kind === "create"

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const name = draft.name.trim()
    if (!name) return

    const slots: MealSlot[] = []
    if (draft.mealsPerDay >= 3) slots.push("breakfast")
    slots.push("lunch")
    if (draft.mealsPerDay >= 2) slots.push("dinner")
    if (draft.includesSnack) slots.push("snack")

    const mealsCount = draft.mealsPerDay + (draft.includesSnack ? 1 : 0)
    const totalMeals = draft.durationDays * mealsCount

    const planMenu =
      isCreate || !originalPlanMenu
        ? buildPlanMenuFor(
            menu,
            draft.durationDays,
            draft.mealsPerDay,
            draft.includesSnack
          )
        : originalPlanMenu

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
      planMenu,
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
            the order journey.
          </DialogDescription>
        </DialogHeader>

        <form
          id="package-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <Field
            label="Name"
            value={draft.name}
            onChange={(v) => update("name", v)}
            placeholder="Balance — 20 day"
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumberField
              label="Duration (days)"
              value={draft.durationDays}
              onChange={(v) => update("durationDays", Math.max(1, v))}
            />
            <NumberField
              label="Meals per day"
              value={draft.mealsPerDay}
              onChange={(v) => update("mealsPerDay", Math.max(1, Math.min(4, v)))}
            />
            <label className="flex flex-col gap-1.5">
              <span className="text-muted-foreground text-xs font-medium">
                Includes snack
              </span>
              <button
                type="button"
                onClick={() => update("includesSnack", !draft.includesSnack)}
                aria-pressed={draft.includesSnack}
                className="border-border rounded-lg border px-3 py-2 text-sm transition-colors aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {draft.includesSnack ? "Yes" : "No"}
              </button>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumberField
              label="Subscribe price"
              value={draft.priceSubscription}
              onChange={(v) => update("priceSubscription", Math.max(0, v))}
            />
            <NumberField
              label="One-time price"
              value={draft.priceOneTime}
              onChange={(v) => update("priceOneTime", Math.max(0, v))}
            />
          </div>

          <Field
            label="Badge (optional)"
            value={draft.badge}
            onChange={(v) => update("badge", v)}
            placeholder="Most popular"
          />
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
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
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
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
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

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10)
          onChange(Number.isFinite(n) ? n : 0)
        }}
        className="bg-background focus-visible:border-foreground/40 focus-visible:ring-foreground/20 w-full rounded-lg border border-border px-3 py-2 text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2"
      />
    </label>
  )
}
