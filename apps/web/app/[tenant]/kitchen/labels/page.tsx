import { notFound } from "next/navigation"

import { LabelsView } from "@/components/kitchen/labels-view"
import { buildLabels, buildPrepList } from "@/components/kitchen/utils"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantKitchenLabelsPage({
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
  const prepList = buildPrepList(activeCustomers, tenant.packages, tenant.menu)
  const labels = buildLabels(prepList)

  return <LabelsView tenant={tenant} labels={labels} />
}
