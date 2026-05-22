import { notFound } from "next/navigation"

import { TenantProvider } from "@/components/tenant-provider"
import { TenantGate } from "@/components/tenant-gate"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)

  if (!tenant) {
    notFound()
  }

  return (
    <TenantProvider tenant={tenant}>
      <TenantGate
        tenantSlug={tenant.id}
        tenantName={tenant.brand.name}
        demoKey={tenant.demoKey}
      >
        {children}
      </TenantGate>
    </TenantProvider>
  )
}
