import { notFound } from "next/navigation"

import { TooltipProvider } from "@workspace/ui/components/tooltip"

import { CustomerDetail } from "@/components/owner/customer-detail/customer-detail"
import { PhasePlaceholder } from "@/components/phase-placeholder"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantCustomerDetailPage({
  params,
}: {
  params: Promise<{ tenant: string; id: string }>
}) {
  const { tenant: slug, id } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  const customer = tenant.mock.customers.find((c) => c.id === id)
  const pkg = customer
    ? tenant.packages.find((p) => p.id === customer.currentPackageId)
    : null

  if (!customer || !pkg) {
    return (
      <PhasePlaceholder
        phase="Customer"
        title="Customer detail — coming soon"
        description="No record found for this customer yet. Drop them into lib/tenants/<id>.ts to light up the full profile."
      />
    )
  }

  return (
    <TooltipProvider>
      <CustomerDetail tenant={tenant} customer={customer} pkg={pkg} />
    </TooltipProvider>
  )
}
