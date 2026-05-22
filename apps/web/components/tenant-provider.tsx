"use client"

import * as React from "react"

import type {
  Ingredient,
  MealItem,
  Package,
  ScheduleEntry,
  Supplier,
  Tenant,
} from "@/lib/tenants/types"
import {
  applyOverrides,
  loadOverrides,
  saveOverrides,
  clearOverrides,
  type PlaceholderOverrides,
} from "@/lib/tenants/placeholder-overrides"
import {
  applyContentOverrides,
  clearContentOverrides,
  loadContentOverrides,
  saveContentOverrides,
  type TenantContentOverrides,
} from "@/lib/tenants/content-overrides"

import { PlaceholderCustomizeDialog } from "@/components/placeholder-customize-dialog"

type TenantContextValue = {
  tenant: Tenant
  isPlaceholder: boolean
  openCustomize: () => void
  setMenu: (menu: MealItem[]) => void
  setPackages: (packages: Package[]) => void
  setSuppliers: (suppliers: Supplier[]) => void
  setIngredients: (ingredients: Ingredient[]) => void
  setSchedule: (schedule: ScheduleEntry[]) => void
  resetContent: () => void
  hasContentOverrides: boolean
}

const TenantContext = React.createContext<TenantContextValue | null>(null)

export function TenantProvider({
  tenant,
  children,
}: {
  tenant: Tenant
  children: React.ReactNode
}) {
  const isPlaceholder = tenant.id === "placeholder"

  const [overrides, setOverrides] = React.useState<PlaceholderOverrides>({})
  const [contentOverrides, setContentOverrides] =
    React.useState<TenantContentOverrides>({})
  const [customizeOpen, setCustomizeOpen] = React.useState(false)

  React.useEffect(() => {
    if (!isPlaceholder) return
    setOverrides(loadOverrides())
  }, [isPlaceholder])

  React.useEffect(() => {
    setContentOverrides(loadContentOverrides(tenant.id))
  }, [tenant.id])

  const effectiveTenant = React.useMemo(() => {
    const branded = isPlaceholder ? applyOverrides(tenant, overrides) : tenant
    return applyContentOverrides(branded, contentOverrides)
  }, [tenant, overrides, contentOverrides, isPlaceholder])

  const style = React.useMemo(() => {
    const vars: Record<string, string> = {
      "--brand-accent": effectiveTenant.brand.accentColor,
      "--brand-accent-foreground": effectiveTenant.brand.accentForeground,
    }
    if (effectiveTenant.brand.secondaryColor) {
      vars["--brand-secondary"] = effectiveTenant.brand.secondaryColor
    }
    if (effectiveTenant.brand.tertiaryColor) {
      vars["--brand-tertiary"] = effectiveTenant.brand.tertiaryColor
    }
    return vars as React.CSSProperties
  }, [
    effectiveTenant.brand.accentColor,
    effectiveTenant.brand.accentForeground,
    effectiveTenant.brand.secondaryColor,
    effectiveTenant.brand.tertiaryColor,
  ])

  const handleApply = React.useCallback((next: PlaceholderOverrides) => {
    setOverrides(next)
    saveOverrides(next)
  }, [])

  const handleReset = React.useCallback(() => {
    setOverrides({})
    clearOverrides()
  }, [])

  const setMenu = React.useCallback(
    (menu: MealItem[]) => {
      setContentOverrides((o) => {
        const next = { ...o, menu }
        saveContentOverrides(tenant.id, next)
        return next
      })
    },
    [tenant.id]
  )

  const setPackages = React.useCallback(
    (packages: Package[]) => {
      setContentOverrides((o) => {
        const next = { ...o, packages }
        saveContentOverrides(tenant.id, next)
        return next
      })
    },
    [tenant.id]
  )

  const setSuppliers = React.useCallback(
    (suppliers: Supplier[]) => {
      setContentOverrides((o) => {
        const next = { ...o, suppliers }
        saveContentOverrides(tenant.id, next)
        return next
      })
    },
    [tenant.id]
  )

  const setIngredients = React.useCallback(
    (ingredients: Ingredient[]) => {
      setContentOverrides((o) => {
        const next = { ...o, ingredients }
        saveContentOverrides(tenant.id, next)
        return next
      })
    },
    [tenant.id]
  )

  const setSchedule = React.useCallback(
    (schedule: ScheduleEntry[]) => {
      setContentOverrides((o) => {
        const next = { ...o, schedule }
        saveContentOverrides(tenant.id, next)
        return next
      })
    },
    [tenant.id]
  )

  const resetContent = React.useCallback(() => {
    setContentOverrides({})
    clearContentOverrides(tenant.id)
  }, [tenant.id])

  const hasContentOverrides = Boolean(
    contentOverrides.menu ||
      contentOverrides.packages ||
      contentOverrides.suppliers ||
      contentOverrides.ingredients ||
      contentOverrides.schedule
  )

  const ctxValue = React.useMemo<TenantContextValue>(
    () => ({
      tenant: effectiveTenant,
      isPlaceholder,
      openCustomize: () => setCustomizeOpen(true),
      setMenu,
      setPackages,
      setSuppliers,
      setIngredients,
      setSchedule,
      resetContent,
      hasContentOverrides,
    }),
    [
      effectiveTenant,
      isPlaceholder,
      setMenu,
      setPackages,
      setSuppliers,
      setIngredients,
      setSchedule,
      resetContent,
      hasContentOverrides,
    ]
  )

  return (
    <TenantContext.Provider value={ctxValue}>
      <div style={style} className="contents">
        {children}
        {isPlaceholder ? (
          <PlaceholderCustomizeDialog
            open={customizeOpen}
            onOpenChange={setCustomizeOpen}
            base={tenant}
            overrides={overrides}
            onApply={handleApply}
            onReset={handleReset}
          />
        ) : null}
      </div>
    </TenantContext.Provider>
  )
}

export function useTenant(): Tenant {
  const ctx = React.useContext(TenantContext)
  if (!ctx) {
    throw new Error("useTenant must be used inside a TenantProvider")
  }
  return ctx.tenant
}

export function useTenantCustomize(): {
  isPlaceholder: boolean
  openCustomize: () => void
} {
  const ctx = React.useContext(TenantContext)
  if (!ctx) {
    throw new Error("useTenantCustomize must be used inside a TenantProvider")
  }
  return { isPlaceholder: ctx.isPlaceholder, openCustomize: ctx.openCustomize }
}

export function useTenantContentEditor(): {
  setMenu: (menu: MealItem[]) => void
  setPackages: (packages: Package[]) => void
  setSuppliers: (suppliers: Supplier[]) => void
  setIngredients: (ingredients: Ingredient[]) => void
  setSchedule: (schedule: ScheduleEntry[]) => void
  resetContent: () => void
  hasContentOverrides: boolean
} {
  const ctx = React.useContext(TenantContext)
  if (!ctx) {
    throw new Error(
      "useTenantContentEditor must be used inside a TenantProvider"
    )
  }
  return {
    setMenu: ctx.setMenu,
    setPackages: ctx.setPackages,
    setSuppliers: ctx.setSuppliers,
    setIngredients: ctx.setIngredients,
    setSchedule: ctx.setSchedule,
    resetContent: ctx.resetContent,
    hasContentOverrides: ctx.hasContentOverrides,
  }
}
