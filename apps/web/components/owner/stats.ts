import type { Tenant } from "@/lib/tenants/types"

export type Stat = {
  label: string
  value: string
  hint: string
  accent: "primary" | "secondary" | "tertiary"
}

export function computeStats(tenant: Tenant): Stat[] {
  const customers = tenant.mock.customers
  const orders = tenant.mock.orders
  const revenue = tenant.mock.revenueHistory

  const active = customers.filter((c) => c.status === "active")
  const oneTime = orders.filter((o) => o.type === "one-time")
  const totalRevenue = revenue.reduce((acc, r) => acc + r.amount, 0)

  const mealsToday = active.reduce((acc, c) => {
    const pkg = tenant.packages.find((p) => p.id === c.currentPackageId)
    if (!pkg) return acc
    return acc + pkg.mealsPerDay + (pkg.includesSnack ? 1 : 0)
  }, 0)

  // Halves of revenueHistory used for a "vs last period" delta on revenue.
  const half = Math.floor(revenue.length / 2)
  const first = revenue.slice(0, half).reduce((a, r) => a + r.amount, 0)
  const second = revenue.slice(half).reduce((a, r) => a + r.amount, 0)
  const deltaPct =
    first > 0 ? Math.round(((second - first) / first) * 100) : 0
  const deltaLabel =
    deltaPct > 0 ? `+${deltaPct}% vs prior 15d` : `${deltaPct}% vs prior 15d`

  const currency = new Intl.NumberFormat(tenant.locale, {
    style: "currency",
    currency: tenant.currency,
    maximumFractionDigits: 0,
  })

  return [
    {
      label: "Active subscriptions",
      value: active.length.toLocaleString(),
      hint: `${customers.length} customers total`,
      accent: "primary",
    },
    {
      label: "One-time this week",
      value: oneTime.length.toLocaleString(),
      hint: `${orders.length} orders in mock`,
      accent: "secondary",
    },
    {
      label: "Monthly revenue",
      value: currency.format(totalRevenue),
      hint: deltaLabel,
      accent: "tertiary",
    },
    {
      label: "Meals to prep today",
      value: mealsToday.toLocaleString(),
      hint: `across ${active.length} active customers`,
      accent: "primary",
    },
  ]
}
