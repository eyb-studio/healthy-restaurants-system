import { notFound } from "next/navigation"

import { KitchenView } from "@/components/kitchen/kitchen-view"
import { buildPrepList, summarize } from "@/components/kitchen/utils"
import { todayIso } from "@/lib/schedule"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantKitchenPage({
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
  const prepList = buildPrepList(
    activeCustomers,
    tenant.packages,
    tenant.menu,
    tenant.schedule,
    todayIso()
  )
  const summary = summarize(prepList)

  return (
    <KitchenView tenant={tenant} prepList={prepList} summary={summary} />
  )
}
