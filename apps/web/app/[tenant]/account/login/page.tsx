import { notFound } from "next/navigation"

import { LoginForm } from "@/components/account/login-form"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantLoginPage({
  params,
}: {
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  const demoEmail =
    tenant.mock.customers.find((c) => c.status === "active")?.email ?? ""

  return <LoginForm tenant={tenant} demoEmail={demoEmail} />
}
