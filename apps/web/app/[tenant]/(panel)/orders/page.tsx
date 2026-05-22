import { notFound } from "next/navigation"

import { OrdersTable } from "@/components/owner/orders-table"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantOrdersPage({
  params,
}: {
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  const orderCount = tenant.mock.orders.length

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 md:px-10 md:py-10">
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
          Orders
        </p>
        <h1 className="text-2xl font-medium tracking-tight sm:text-3xl md:text-4xl">
          All orders
        </h1>
        <p className="text-muted-foreground text-sm">
          {orderCount} {orderCount === 1 ? "order" : "orders"} across every
          customer and package, newest delivery first.
        </p>
      </header>

      <OrdersTable tenant={tenant} title="All orders" enableFilters />
    </main>
  )
}
