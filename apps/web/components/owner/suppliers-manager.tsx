"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Truck,
  X,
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
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { cn } from "@workspace/ui/lib/utils"

import {
  useTenant,
  useTenantContentEditor,
} from "@/components/tenant-provider"
import { formatPrice } from "@/lib/format"
import { formatQty } from "@/lib/restock"
import {
  newIngredientId,
  newSupplierId,
} from "@/lib/tenants/content-overrides"
import type {
  Ingredient,
  IngredientCategory,
  IngredientUnit,
  Supplier,
} from "@/lib/tenants/types"

const CATEGORIES: IngredientCategory[] = [
  "protein",
  "carb",
  "fat",
  "veg",
  "fruit",
  "dairy",
  "other",
]

const UNITS: IngredientUnit[] = ["g", "kg", "ml", "l", "piece"]

type IngredientDraft = Omit<Ingredient, "id">
type SupplierDialogMode =
  | { kind: "edit"; supplier: Supplier }
  | { kind: "create" }
  | null
type IngredientDialogMode =
  | { kind: "edit"; ingredient: Ingredient }
  | { kind: "create" }
  | null

export function SuppliersManager() {
  const tenant = useTenant()
  const { setSuppliers, setIngredients, resetContent, hasContentOverrides } =
    useTenantContentEditor()

  const [supplierFilter, setSupplierFilter] = React.useState<string | "all">(
    "all"
  )
  const [categoryFilter, setCategoryFilter] = React.useState<
    IngredientCategory | "all"
  >("all")
  const [query, setQuery] = React.useState("")

  const [supplierMode, setSupplierMode] =
    React.useState<SupplierDialogMode>(null)
  const [ingredientMode, setIngredientMode] =
    React.useState<IngredientDialogMode>(null)

  const filteredIngredients = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return tenant.ingredients.filter((ing) => {
      if (supplierFilter !== "all" && ing.supplierId !== supplierFilter)
        return false
      if (categoryFilter !== "all" && ing.category !== categoryFilter)
        return false
      if (q && !ing.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [tenant.ingredients, supplierFilter, categoryFilter, query])

  const ingredientCountBySupplier = React.useMemo(() => {
    const m = new Map<string, number>()
    for (const ing of tenant.ingredients) {
      m.set(ing.supplierId, (m.get(ing.supplierId) ?? 0) + 1)
    }
    return m
  }, [tenant.ingredients])

  const lowStockCountBySupplier = React.useMemo(() => {
    const m = new Map<string, number>()
    for (const ing of tenant.ingredients) {
      if (
        typeof ing.stockQty === "number" &&
        typeof ing.reorderAt === "number" &&
        ing.stockQty < ing.reorderAt
      ) {
        m.set(ing.supplierId, (m.get(ing.supplierId) ?? 0) + 1)
      }
    }
    return m
  }, [tenant.ingredients])

  const totalLowStock = React.useMemo(
    () =>
      Array.from(lowStockCountBySupplier.values()).reduce((s, n) => s + n, 0),
    [lowStockCountBySupplier]
  )

  function handleSaveSupplier(supplier: Supplier) {
    const i = tenant.suppliers.findIndex((s) => s.id === supplier.id)
    if (i >= 0) {
      const next = [...tenant.suppliers]
      next[i] = supplier
      setSuppliers(next)
    } else {
      setSuppliers([...tenant.suppliers, supplier])
    }
  }

  function handleDeleteSupplier(id: string) {
    const count = ingredientCountBySupplier.get(id) ?? 0
    if (count > 0) {
      window.alert(
        `Can't delete — ${count} ingredient${count === 1 ? "" : "s"} still linked to this supplier.`
      )
      return
    }
    setSuppliers(tenant.suppliers.filter((s) => s.id !== id))
    if (supplierFilter === id) setSupplierFilter("all")
  }

  function handleSaveIngredient(ingredient: Ingredient) {
    const i = tenant.ingredients.findIndex((x) => x.id === ingredient.id)
    if (i >= 0) {
      const next = [...tenant.ingredients]
      next[i] = ingredient
      setIngredients(next)
    } else {
      setIngredients([...tenant.ingredients, ingredient])
    }
  }

  function handleDeleteIngredient(id: string) {
    setIngredients(tenant.ingredients.filter((x) => x.id !== id))
  }

  const filtersActive =
    query.trim() !== "" || supplierFilter !== "all" || categoryFilter !== "all"

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          {tenant.suppliers.length}{" "}
          {tenant.suppliers.length === 1 ? "supplier" : "suppliers"} ·{" "}
          {tenant.ingredients.length}{" "}
          {tenant.ingredients.length === 1 ? "ingredient" : "ingredients"}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {totalLowStock > 0 ? (
            <Button asChild size="sm" variant="outline">
              <Link href={`/${tenant.id}/suppliers/restock`}>
                <AlertTriangle className="size-3.5 text-amber-600 dark:text-amber-400" data-icon="inline-start" />
                {totalLowStock} below reorder
                <ArrowRight className="size-3.5" data-icon="inline-end" />
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm" variant="outline">
              <Link href={`/${tenant.id}/suppliers/restock`}>
                Restock report
                <ArrowRight className="size-3.5" data-icon="inline-end" />
              </Link>
            </Button>
          )}
          {hasContentOverrides ? (
            <Button variant="ghost" size="sm" onClick={resetContent}>
              <RotateCcw className="size-3.5" data-icon="inline-start" />
              Reset all overrides
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(260px,1fr)_2.4fr]">
        {/* Suppliers column */}
        <section
          className={cn(
            cardVariants({ variant: "default" }),
            "flex min-w-0 flex-col"
          )}
        >
          <div className="border-border/60 flex items-center justify-between gap-3 border-b px-4 py-3">
            <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
              Suppliers
            </p>
            <Button
              size="xs"
              onClick={() => setSupplierMode({ kind: "create" })}
            >
              <Plus className="size-3" data-icon="inline-start" />
              Add
            </Button>
          </div>
          <ul className="divide-border/60 flex flex-col divide-y">
            <li>
              <button
                type="button"
                onClick={() => setSupplierFilter("all")}
                aria-pressed={supplierFilter === "all"}
                className={cn(
                  "hover:bg-muted/40 flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm transition-colors",
                  supplierFilter === "all" && "bg-muted/40 font-medium"
                )}
              >
                <span>All suppliers</span>
                <span className="text-muted-foreground tabular-nums text-xs">
                  {tenant.ingredients.length}
                </span>
              </button>
            </li>
            {tenant.suppliers.length === 0 ? (
              <li className="text-muted-foreground flex items-center gap-2 px-4 py-3 text-sm">
                <Truck className="size-3.5" />
                No suppliers yet — add one to start.
              </li>
            ) : (
              tenant.suppliers.map((s) => {
                const active = supplierFilter === s.id
                const count = ingredientCountBySupplier.get(s.id) ?? 0
                const lowCount = lowStockCountBySupplier.get(s.id) ?? 0
                return (
                  <li key={s.id} className="group">
                    <div
                      className={cn(
                        "hover:bg-muted/40 flex w-full items-start gap-2 px-4 py-2.5 transition-colors",
                        active && "bg-muted/40"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSupplierFilter(s.id)}
                        aria-pressed={active}
                        className="flex min-w-0 flex-1 flex-col gap-0.5 text-left"
                      >
                        <span
                          className={cn(
                            "truncate text-sm",
                            active && "font-medium"
                          )}
                        >
                          {s.name}
                        </span>
                        {s.contact ? (
                          <span className="text-muted-foreground truncate text-xs">
                            {s.contact}
                          </span>
                        ) : null}
                      </button>
                      <div className="flex items-center gap-1">
                        {lowCount > 0 ? (
                          <span
                            className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 dark:text-amber-300"
                            title={`${lowCount} below reorder`}
                          >
                            <AlertTriangle className="size-2.5" />
                            {lowCount}
                          </span>
                        ) : null}
                        <span className="text-muted-foreground tabular-nums text-xs">
                          {count}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSupplierMode({ kind: "edit", supplier: s })
                          }
                          aria-label={`Edit ${s.name}`}
                          className="text-muted-foreground hover:text-foreground rounded p-1 opacity-0 transition-opacity group-hover:opacity-100"
                        >
                          <Pencil className="size-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSupplier(s.id)}
                          aria-label={`Delete ${s.name}`}
                          className="text-muted-foreground hover:text-destructive rounded p-1 opacity-0 transition-opacity group-hover:opacity-100"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })
            )}
          </ul>
        </section>

        {/* Ingredients column */}
        <section
          className={cn(
            cardVariants({ variant: "default" }),
            "flex min-w-0 flex-col"
          )}
        >
          <div className="border-border/60 flex flex-col gap-3 border-b px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
                Ingredients
              </p>
              <div className="flex items-center gap-2">
                {filtersActive ? (
                  <span className="text-muted-foreground tabular-nums text-xs">
                    {filteredIngredients.length} of {tenant.ingredients.length}
                  </span>
                ) : null}
                <Button
                  size="xs"
                  onClick={() => setIngredientMode({ kind: "create" })}
                  disabled={tenant.suppliers.length === 0}
                >
                  <Plus className="size-3" data-icon="inline-start" />
                  Add
                </Button>
              </div>
            </div>
            <div className="relative">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ingredients…"
                className="h-8 pl-9 pr-8 text-sm"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 transition-colors"
                >
                  <X className="size-3" />
                </button>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-muted-foreground me-1 text-xs">
                Category:
              </span>
              <CategoryChip
                active={categoryFilter === "all"}
                onClick={() => setCategoryFilter("all")}
              >
                All
              </CategoryChip>
              {CATEGORIES.map((c) => (
                <CategoryChip
                  key={c}
                  active={categoryFilter === c}
                  onClick={() => setCategoryFilter(c)}
                >
                  {c}
                </CategoryChip>
              ))}
            </div>
          </div>

          {filteredIngredients.length === 0 ? (
            <div className="text-muted-foreground flex flex-col items-center gap-1 px-5 py-10 text-center text-sm">
              <p>
                {tenant.ingredients.length === 0
                  ? "No ingredients yet — add a supplier first, then catalog ingredients."
                  : "No ingredients match these filters."}
              </p>
              {filtersActive ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("")
                    setSupplierFilter("all")
                    setCategoryFilter("all")
                  }}
                  className="text-foreground text-xs underline-offset-2 hover:underline"
                >
                  Reset filters
                </button>
              ) : null}
            </div>
          ) : (
            <ul className="divide-border/60 flex flex-col divide-y">
              {filteredIngredients.map((ing) => {
                const supplier = tenant.suppliers.find(
                  (s) => s.id === ing.supplierId
                )
                const hasStock =
                  typeof ing.stockQty === "number" &&
                  typeof ing.reorderAt === "number"
                const low =
                  hasStock && ing.stockQty! < ing.reorderAt!
                return (
                  <li
                    key={ing.id}
                    className="hover:bg-muted/30 group grid grid-cols-1 gap-1 px-4 py-2.5 transition-colors md:grid-cols-[1.5fr_1.1fr_1.1fr_0.9fr_2.4rem] md:items-center md:gap-3"
                  >
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium">
                        {ing.name}
                      </span>
                      {ing.category ? (
                        <span className="text-muted-foreground text-[10px] tracking-wider uppercase">
                          {ing.category}
                        </span>
                      ) : null}
                    </div>
                    <span className="text-muted-foreground truncate text-xs md:text-sm">
                      {supplier?.name ?? "—"}
                    </span>
                    <div className="flex min-w-0 flex-col">
                      {hasStock ? (
                        <>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 text-sm tabular-nums",
                              low
                                ? "text-red-700 dark:text-red-300 font-medium"
                                : "text-foreground"
                            )}
                          >
                            {low ? (
                              <AlertTriangle className="size-3 shrink-0" />
                            ) : null}
                            {formatQty(ing.stockQty!, ing.unit)}
                          </span>
                          <span className="text-muted-foreground text-[10px] tabular-nums">
                            reorder at {formatQty(ing.reorderAt!, ing.unit)}
                          </span>
                        </>
                      ) : (
                        <span className="text-muted-foreground text-xs italic">
                          not tracked
                        </span>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="text-foreground tabular-nums">
                        {formatPrice(ing.pricePerUnit, tenant)}
                      </span>
                      <span className="text-muted-foreground text-[10px]">
                        per {ing.unit}
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setIngredientMode({ kind: "edit", ingredient: ing })
                        }
                        aria-label={`Edit ${ing.name}`}
                        className="text-muted-foreground hover:text-foreground rounded p-1 opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteIngredient(ing.id)}
                        aria-label={`Delete ${ing.name}`}
                        className="text-muted-foreground hover:text-destructive rounded p-1 opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <SupplierEditDialog
        mode={supplierMode}
        onOpenChange={(open) => {
          if (!open) setSupplierMode(null)
        }}
        onSave={handleSaveSupplier}
      />
      <IngredientEditDialog
        mode={ingredientMode}
        suppliers={tenant.suppliers}
        defaultSupplierId={
          supplierFilter !== "all" ? supplierFilter : undefined
        }
        onOpenChange={(open) => {
          if (!open) setIngredientMode(null)
        }}
        onSave={handleSaveIngredient}
      />
    </div>
  )
}

function CategoryChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full px-2.5 py-0.5 text-xs capitalize transition-colors",
        active
          ? "bg-foreground text-background font-medium"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {children}
    </button>
  )
}

function SupplierEditDialog({
  mode,
  onOpenChange,
  onSave,
}: {
  mode: SupplierDialogMode
  onOpenChange: (open: boolean) => void
  onSave: (supplier: Supplier) => void
}) {
  const open = mode !== null
  const isCreate = mode?.kind === "create"
  const [name, setName] = React.useState("")
  const [contact, setContact] = React.useState("")

  React.useEffect(() => {
    if (!mode) return
    if (mode.kind === "edit") {
      setName(mode.supplier.name)
      setContact(mode.supplier.contact ?? "")
    } else {
      setName("")
      setContact("")
    }
  }, [mode])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    const id =
      mode?.kind === "edit" ? mode.supplier.id : newSupplierId(trimmed)
    onSave({
      id,
      name: trimmed,
      contact: contact.trim() || undefined,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isCreate ? "Add supplier" : "Edit supplier"}
          </DialogTitle>
          <DialogDescription>
            Suppliers are the sources behind every ingredient. Contact info is
            optional but useful at order time.
          </DialogDescription>
        </DialogHeader>
        <form
          id="supplier-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-3"
        >
          <TextField
            id="supplier-name"
            label="Name"
            value={name}
            onChange={setName}
            placeholder="Ajman Central Market"
            required
          />
          <TextField
            id="supplier-contact"
            label="Contact (optional)"
            value={contact}
            onChange={setContact}
            placeholder="Abdullah · +971 50 555 0142"
          />
        </form>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" form="supplier-form">
            {isCreate ? "Add supplier" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function IngredientEditDialog({
  mode,
  suppliers,
  defaultSupplierId,
  onOpenChange,
  onSave,
}: {
  mode: IngredientDialogMode
  suppliers: Supplier[]
  defaultSupplierId?: string
  onOpenChange: (open: boolean) => void
  onSave: (ing: Ingredient) => void
}) {
  const open = mode !== null
  const isCreate = mode?.kind === "create"

  const [draft, setDraft] = React.useState<IngredientDraft>({
    name: "",
    unit: "kg",
    pricePerUnit: 0,
    supplierId: suppliers[0]?.id ?? "",
    category: "other",
  })

  React.useEffect(() => {
    if (!mode) return
    if (mode.kind === "edit") {
      const { id: _id, ...rest } = mode.ingredient
      void _id
      setDraft(rest)
    } else {
      setDraft({
        name: "",
        unit: "kg",
        pricePerUnit: 0,
        supplierId: defaultSupplierId ?? suppliers[0]?.id ?? "",
        category: "other",
      })
    }
  }, [mode, suppliers, defaultSupplierId])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const name = draft.name.trim()
    if (!name || !draft.supplierId) return
    const id =
      mode?.kind === "edit" ? mode.ingredient.id : newIngredientId(name)
    onSave({ ...draft, id, name })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isCreate ? "Add ingredient" : "Edit ingredient"}
          </DialogTitle>
          <DialogDescription>
            Price is per one unit (per kg, per piece, per litre, etc.). Meal
            cost recalculates immediately.
          </DialogDescription>
        </DialogHeader>
        <form
          id="ingredient-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-3"
        >
          <TextField
            id="ingredient-name"
            label="Name"
            value={draft.name}
            onChange={(v) => setDraft((d) => ({ ...d, name: v }))}
            placeholder="Chicken breast (skinless)"
            required
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <SelectField
              id="ingredient-unit"
              label="Unit"
              value={draft.unit}
              onChange={(v) =>
                setDraft((d) => ({ ...d, unit: v as IngredientUnit }))
              }
              options={UNITS.map((u) => ({ value: u, label: u }))}
            />
            <NumField
              id="ingredient-price"
              label="Price / unit"
              value={draft.pricePerUnit}
              onChange={(v) => setDraft((d) => ({ ...d, pricePerUnit: v }))}
            />
            <SelectField
              id="ingredient-category"
              label="Category"
              value={draft.category ?? "other"}
              onChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  category: v as IngredientCategory,
                }))
              }
              options={CATEGORIES.map((c) => ({
                value: c,
                label: c.charAt(0).toUpperCase() + c.slice(1),
              }))}
            />
          </div>
          <SelectField
            id="ingredient-supplier"
            label="Supplier"
            value={draft.supplierId}
            onChange={(v) => setDraft((d) => ({ ...d, supplierId: v }))}
            options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
            placeholder="Pick a supplier"
          />
        </form>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" form="ingredient-form">
            {isCreate ? "Add ingredient" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  required?: boolean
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
        required={required}
      />
    </div>
  )
}

function NumField({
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
        inputMode="decimal"
        min={0}
        step="0.001"
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const n = parseFloat(e.target.value)
          onChange(Number.isFinite(n) ? n : 0)
        }}
        className="tabular-nums"
      />
    </div>
  )
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={placeholder ?? "Select…"} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
