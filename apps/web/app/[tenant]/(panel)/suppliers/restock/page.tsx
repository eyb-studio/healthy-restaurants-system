import { notFound } from "next/navigation"

import { RestockReport } from "@/components/owner/restock-report"
import { consumeForPeriod } from "@/lib/restock"
import { todayIso } from "@/lib/schedule"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantRestockPage({
  params,
}: {
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  const activeCustomers = tenant.mock.customers.filter(
    (c) => c.status === "active"
  )

  const monthlyConsumption = consumeForPeriod(
    activeCustomers,
    tenant.packages,
    tenant.menu,
    tenant.ingredients,
    tenant.schedule,
    30,
    todayIso()
  )

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 md:px-10 md:py-10">
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
          Suppliers
        </p>
        <h1 className="text-2xl font-medium tracking-tight sm:text-3xl md:text-4xl">
          Restock report
        </h1>
        <p className="text-muted-foreground text-sm">
          A ready-to-send order per supplier. Switch between today's low-stock
          alerts and the next 30 days' forecast.
        </p>
      </header>

      <RestockReport
        tenant={tenant}
        monthlyConsumption={monthlyConsumption}
      />
    </main>
  )
}
