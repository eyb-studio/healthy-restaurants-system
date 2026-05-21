import { notFound } from "next/navigation"

import { TooltipProvider } from "@workspace/ui/components/tooltip"

import { BillingCard } from "@/components/owner/billing-card"
import { NotificationsFeed } from "@/components/owner/notifications-feed"
import { OrdersTable } from "@/components/owner/orders-table"
import { OwnerNav } from "@/components/owner/nav"
import { RevenueChart } from "@/components/owner/revenue-chart"
import { StatCard } from "@/components/owner/stat-card"
import { computeStats } from "@/components/owner/stats"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantDashboardPage({
  params,
}: {
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  const stats = computeStats(tenant)
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })

  return (
    <TooltipProvider>
      <div className="bg-background text-foreground flex min-h-svh flex-col">
        <OwnerNav tenant={tenant} />

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 overflow-x-hidden px-4 py-8 sm:px-6 md:px-10 md:py-10">
          <header className="flex flex-col gap-2">
            <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
              {today}
            </p>
            <h1 className="text-2xl font-medium tracking-tight sm:text-3xl md:text-4xl">
              Welcome back, {tenant.brand.name}.
            </h1>
            <p className="text-muted-foreground text-sm">
              Here's how your kitchen is doing today.
            </p>
          </header>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <StatCard key={stat.label} stat={stat} />
            ))}
          </section>

          <section>
            <BillingCard tenant={tenant} />
          </section>

          <section>
            <RevenueChart tenant={tenant} />
          </section>

          <section className="grid gap-4 lg:grid-cols-[2fr_3fr]">
            <NotificationsFeed
              notifications={tenant.mock.notifications}
            />
            <OrdersTable tenant={tenant} />
          </section>
        </main>
      </div>
    </TooltipProvider>
  )
}
