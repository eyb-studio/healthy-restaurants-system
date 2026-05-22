import { notFound } from "next/navigation"

import { LabelsView } from "@/components/kitchen/labels-view"
import {
  buildLabels,
  buildPrepList,
  formatIsoDate,
  parseIsoDate,
} from "@/components/kitchen/utils"
import type { LabelDisplayMode } from "@/components/kitchen/utils"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantKitchenLabelsPage({
  params,
  searchParams,
}: {
  params: Promise<{ tenant: string }>
  searchParams: Promise<{ date?: string; as?: string; meal?: string }>
}) {
  const { tenant: slug } = await params
  const {
    date: dateParam,
    as: asParam,
    meal: mealParam,
  } = await searchParams
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  const deliveryDate = formatIsoDate(parseIsoDate(dateParam))
  // Tenant-level baseline: used only when a customer has no `showLabelAs`
  // preference and the top toggle is in "Auto" mode.
  const tenantDefault: LabelDisplayMode = tenant.defaultLabelDisplay ?? "name"
  // Top toggle force override: when set, wins over every per-customer
  // preference and session flip. Null when the staff hasn't forced a mode.
  const forceMode: LabelDisplayMode | null =
    asParam === "id" || asParam === "name" ? asParam : null

  const activeCustomers = tenant.mock.customers.filter(
    (c) => c.status === "active"
  )
  const prepList = buildPrepList(
    activeCustomers,
    tenant.packages,
    tenant.menu,
    tenant.schedule,
    deliveryDate
  )
  const scopedPrep = mealParam
    ? prepList.filter((item) => item.meal.id === mealParam)
    : prepList
  const labels = buildLabels(scopedPrep, {
    deliveryDate,
    defaultDisplay: tenantDefault,
  })
  const scopedMealName =
    mealParam && scopedPrep[0] ? scopedPrep[0].meal.name : undefined

  return (
    <LabelsView
      tenant={tenant}
      labels={labels}
      date={deliveryDate}
      tenantDefault={tenantDefault}
      forceMode={forceMode}
      scopedMealName={scopedMealName}
    />
  )
}
