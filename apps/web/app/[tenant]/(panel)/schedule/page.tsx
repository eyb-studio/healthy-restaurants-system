import { notFound } from "next/navigation"

import { ScheduleEditor } from "@/components/owner/schedule-editor"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantSchedulePage({
  params,
}: {
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  return (
    <main className="flex w-full flex-col gap-6 px-4 py-6 sm:px-6 md:px-10 md:py-8">
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
          Kitchen schedule
        </p>
        <h1 className="text-2xl font-medium tracking-tight sm:text-3xl md:text-4xl">
          Master meal calendar
        </h1>
        <p className="text-muted-foreground max-w-prose text-sm">
          One schedule per restaurant. Every package — regardless of duration
          or meals/day — draws from this calendar. Pick which meals are on
          offer for each date and slot; the system picks one per customer
          (allergen-filtered, macro-scored when applicable) at delivery time.
        </p>
      </header>

      <ScheduleEditor />
    </main>
  )
}
