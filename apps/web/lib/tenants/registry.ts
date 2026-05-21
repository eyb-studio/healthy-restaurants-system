import type { Tenant } from "./types"
import { dietbox } from "./dietbox"
import { placeholder } from "./placeholder"

const tenants: Record<string, Tenant> = {
  [dietbox.id]: dietbox,
  [placeholder.id]: placeholder,
}

export function getTenant(slug: string): Tenant | undefined {
  return tenants[slug]
}

export function listTenants(): Tenant[] {
  return Object.values(tenants)
}

export const tenantSlugs = Object.keys(tenants)
