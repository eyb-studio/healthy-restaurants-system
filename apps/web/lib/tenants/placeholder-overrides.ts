import type { Currency, Tenant } from "./types"

export type PlaceholderOverrides = {
  name?: string
  tagline?: string
  accentColor?: string
  logoUrl?: string
  heroImageUrl?: string
  currency?: Currency
}

const STORAGE_KEY = "placeholder-overrides:v1"

const LOCALE_BY_CURRENCY: Record<Currency, string> = {
  USD: "en-US",
  AED: "en-AE",
  EUR: "en-IE",
  GBP: "en-GB",
}

export function loadOverrides(): PlaceholderOverrides {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return typeof parsed === "object" && parsed !== null ? parsed : {}
  } catch {
    return {}
  }
}

export function saveOverrides(value: PlaceholderOverrides): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // ignore quota / private-mode errors
  }
}

export function clearOverrides(): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

function getContrastingText(hex: string): string {
  const c = hex.replace("#", "").trim()
  if (!/^[0-9a-fA-F]{6}$/.test(c)) return "#FFFFFF"
  const r = parseInt(c.slice(0, 2), 16) / 255
  const g = parseInt(c.slice(2, 4), 16) / 255
  const b = parseInt(c.slice(4, 6), 16) / 255
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return lum > 0.55 ? "#0F0F0F" : "#FFFFFF"
}

export function applyOverrides(
  base: Tenant,
  overrides: PlaceholderOverrides
): Tenant {
  const currency = overrides.currency ?? base.currency
  return {
    ...base,
    currency,
    locale: LOCALE_BY_CURRENCY[currency] ?? base.locale,
    brand: {
      ...base.brand,
      name: overrides.name?.trim() || base.brand.name,
      tagline: overrides.tagline?.trim() || base.brand.tagline,
      logoUrl:
        overrides.logoUrl !== undefined
          ? overrides.logoUrl.trim()
          : base.brand.logoUrl,
      heroImageUrl:
        overrides.heroImageUrl?.trim() || base.brand.heroImageUrl,
      accentColor: overrides.accentColor?.trim() || base.brand.accentColor,
      accentForeground: overrides.accentColor
        ? getContrastingText(overrides.accentColor)
        : base.brand.accentForeground,
    },
  }
}
