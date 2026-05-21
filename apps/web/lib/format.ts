import type { Tenant } from "@/lib/tenants/types"

export function formatPrice(amount: number, tenant: Tenant): string {
  return new Intl.NumberFormat(tenant.locale, {
    style: "currency",
    currency: tenant.currency,
    maximumFractionDigits: 0,
  }).format(amount)
}
