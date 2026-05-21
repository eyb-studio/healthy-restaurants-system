import { notFound } from "next/navigation"

import { OrderJourney } from "@/components/order/order-journey"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantOrderPage({
  params,
}: {
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  if (tenant.packages.length === 0 || tenant.menu.length === 0) {
    return (
      <main className="mx-auto flex min-h-svh max-w-md items-center px-6">
        <div className="flex flex-col gap-3">
          <p className="text-muted-foreground text-xs tracking-widest uppercase">
            Order journey
          </p>
          <h1 className="text-2xl font-medium tracking-tight">
            Menu coming soon
          </h1>
          <p className="text-muted-foreground">
            {tenant.brand.name} hasn't added a menu yet. Drop in packages and
            meals in <code>lib/tenants/{tenant.id}.ts</code> to enable
            ordering.
          </p>
        </div>
      </main>
    )
  }

  return <OrderJourney tenant={tenant} />
}
