import { notFound } from "next/navigation"

import { AccountPortal } from "@/components/account/account-portal"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantAccountPage({
  params,
}: {
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  const customer =
    tenant.mock.customers.find((c) => c.status === "active") ??
    tenant.mock.customers[0]
  const pkg = customer
    ? (tenant.packages.find((p) => p.id === customer.currentPackageId) ??
      tenant.packages[0])
    : null

  if (!customer || !pkg) {
    return (
      <main className="mx-auto flex min-h-svh max-w-md items-center px-6">
        <div className="flex flex-col gap-3">
          <p className="text-muted-foreground text-xs tracking-widest uppercase">
            Your account
          </p>
          <h1 className="text-2xl font-medium tracking-tight">
            Portal coming soon
          </h1>
          <p className="text-muted-foreground">
            {tenant.brand.name} hasn&apos;t added customers or packages yet.
            Drop them in <code>lib/tenants/{tenant.id}.ts</code> to enable the
            portal.
          </p>
        </div>
      </main>
    )
  }

  return <AccountPortal tenant={tenant} customer={customer} pkg={pkg} />
}
