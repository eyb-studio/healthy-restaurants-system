import type { Currency, Tenant } from "@/lib/tenants/types"

type TierId = "starter" | "growth" | "scale"

export type SaasTier = {
  id: TierId
  name: string
  description: string
  maxCustomers: number | null
}

export const SAAS_TIERS: SaasTier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Up to 50 active customers",
    maxCustomers: 50,
  },
  {
    id: "growth",
    name: "Growth",
    description: "Up to 200 active customers",
    maxCustomers: 200,
  },
  {
    id: "scale",
    name: "Scale",
    description: "Unlimited customers",
    maxCustomers: null,
  },
]

const TIER_PRICES: Record<Currency, Record<TierId, number>> = {
  USD: { starter: 129, growth: 249, scale: 449 },
  AED: { starter: 479, growth: 919, scale: 1649 },
  EUR: { starter: 119, growth: 229, scale: 419 },
  GBP: { starter: 99, growth: 199, scale: 359 },
}

export type SaasBill = {
  tier: SaasTier
  price: number
  activeCustomers: number
  nextChargeDate: string
}

export function computeSaasBill(tenant: Tenant, today: Date = new Date()): SaasBill {
  const activeCustomers = tenant.mock.customers.filter(
    (c) => c.status === "active"
  ).length
  const tier =
    SAAS_TIERS.find(
      (t) => t.maxCustomers === null || activeCustomers <= t.maxCustomers
    ) ?? SAAS_TIERS[SAAS_TIERS.length - 1]!
  const price = TIER_PRICES[tenant.currency][tier.id]
  const nextChargeDate = firstOfNextMonth(today).toISOString().slice(0, 10)
  return { tier, price, activeCustomers, nextChargeDate }
}

function firstOfNextMonth(d: Date): Date {
  const year = d.getUTCFullYear()
  const month = d.getUTCMonth()
  return new Date(Date.UTC(year, month + 1, 1))
}

export function getTierPrice(currency: Currency, tier: SaasTier): number {
  return TIER_PRICES[currency][tier.id]
}

export type SaasInvoice = {
  id: string
  date: string
  tierName: string
  amount: number
  status: "paid" | "due"
}

export function generateInvoices(
  tenant: Tenant,
  months: number = 6,
  today: Date = new Date()
): SaasInvoice[] {
  const bill = computeSaasBill(tenant, today)
  const invoices: SaasInvoice[] = []
  for (let i = 0; i < months; i++) {
    const d = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - i, 1)
    )
    invoices.push({
      id: `inv-${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}`,
      date: d.toISOString().slice(0, 10),
      tierName: bill.tier.name,
      amount: bill.price,
      status: i === 0 ? "due" : "paid",
    })
  }
  return invoices
}
