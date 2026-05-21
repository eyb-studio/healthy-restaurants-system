import { notFound } from "next/navigation"

import { OwnerNav } from "@/components/owner/nav"
import { PackageManager } from "@/components/owner/package-manager"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantPackagesPage({
  params,
}: {
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <OwnerNav tenant={tenant} />

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 md:px-10 md:py-10">
        <header className="flex flex-col gap-2">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
            Packages
          </p>
          <h1 className="text-2xl font-medium tracking-tight sm:text-3xl md:text-4xl">
            Your plans
          </h1>
          <p className="text-muted-foreground text-sm">
            Edit pricing, duration, and meals-per-day for any plan. Changes
            apply to the landing page and Step 1 of the order journey.
          </p>
        </header>

        <PackageManager />
      </main>
    </div>
  )
}
