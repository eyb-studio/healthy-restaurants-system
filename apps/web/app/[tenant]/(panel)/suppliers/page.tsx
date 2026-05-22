import { notFound } from "next/navigation"

import { SuppliersManager } from "@/components/owner/suppliers-manager"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantSuppliersPage({
  params,
}: {
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 md:px-10 md:py-10">
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
          Suppliers & ingredients
        </p>
        <h1 className="text-2xl font-medium tracking-tight sm:text-3xl md:text-4xl">
          Where {tenant.brand.name} sources from
        </h1>
        <p className="text-muted-foreground text-sm">
          Catalog every ingredient with its supplier and per-unit price.
          Meal COGS auto-updates wherever ingredients are referenced.
        </p>
      </header>

      <SuppliersManager />
    </main>
  )
}
