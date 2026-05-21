"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChefHat,
  Printer,
  RefreshCcw,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"

import type { Tenant } from "@/lib/tenants/types"

import { PrepRow } from "./prep-row"
import { formatLongDate, formatTime } from "./utils"
import type { PrepItem, PrepSummary } from "./utils"

export function KitchenView({
  tenant,
  prepList,
  summary,
}: {
  tenant: Tenant
  prepList: PrepItem[]
  summary: PrepSummary
}) {
  const [allPrepared, setAllPrepared] = React.useState(false)
  const [completedAt, setCompletedAt] = React.useState<Date | null>(null)
  const date = React.useMemo(() => new Date(), [])

  const handleMarkAll = () => {
    setAllPrepared(true)
    setCompletedAt(new Date())
  }

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <Header tenant={tenant} />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-10 md:px-10">
        <section className="flex flex-col gap-3">
          <p className="text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.2em] uppercase">
            <ChefHat className="size-3.5" />
            Kitchen · today
          </p>
          <h1 className="text-4xl font-medium tracking-tight md:text-5xl">
            {formatLongDate(date, tenant.locale)}
          </h1>
          <p className="text-muted-foreground text-sm">
            <span className="text-foreground font-medium tabular-nums">
              {summary.totalPortions}
            </span>{" "}
            portions ·{" "}
            <span className="text-foreground font-medium tabular-nums">
              {summary.uniqueMeals}
            </span>{" "}
            unique meals ·{" "}
            <span className="text-foreground font-medium tabular-nums">
              {summary.uniqueCustomers}
            </span>{" "}
            customers
          </p>
          {summary.swaps > 0 ? (
            <p className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
              <RefreshCcw className="size-3" />
              <span>
                <span className="text-foreground font-medium tabular-nums">
                  {summary.swaps}
                </span>{" "}
                meal{summary.swaps === 1 ? "" : "s"} auto-substituted for
                allergens
              </span>
            </p>
          ) : null}

          {prepList.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button asChild size="sm" variant="outline">
                <Link href={`/${tenant.id}/kitchen/labels`}>
                  <Printer className="size-3.5" data-icon="inline-start" />
                  Print {summary.totalPortions} branded labels
                  <ArrowRight className="size-3.5" data-icon="inline-end" />
                </Link>
              </Button>
            </div>
          ) : null}
        </section>

        {prepList.length > 0 ? (
          <ol className="flex flex-col gap-2">
            {prepList.map((item) => (
              <PrepRow key={item.meal.id} item={item} marked={allPrepared} />
            ))}
          </ol>
        ) : (
          <div className="border-border/60 flex flex-col items-center gap-2 rounded-2xl border border-dashed py-16 text-center">
            <ChefHat className="text-muted-foreground size-6" />
            <p className="text-base font-medium tracking-tight">
              Quiet morning.
            </p>
            <p className="text-muted-foreground text-sm">
              No active subscriptions need prep today.
            </p>
          </div>
        )}

        {prepList.length > 0 ? (
          <div className="flex flex-col items-center gap-2 pt-2">
            <Button
              size="lg"
              disabled={allPrepared}
              onClick={handleMarkAll}
              className="min-w-64"
            >
              {allPrepared && completedAt ? (
                <>
                  <Check className="size-4" data-icon="inline-start" />
                  All prepared at {formatTime(completedAt, tenant.locale)}
                </>
              ) : (
                <>Mark all prepared</>
              )}
            </Button>
            <p className="text-muted-foreground text-xs">
              {allPrepared
                ? "Owner will see this on the dashboard."
                : "Sends a daily summary to the owner."}
            </p>
          </div>
        ) : null}
      </main>
    </div>
  )
}

function Header({ tenant }: { tenant: Tenant }) {
  return (
    <header className="border-border/60 sticky top-0 z-30 border-b backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-6 px-6 py-3 md:px-10">
        <Link
          href={`/${tenant.id}`}
          className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" />
          {tenant.brand.logoUrl ? (
            <span className="relative size-6 overflow-hidden rounded-full">
              <Image
                src={tenant.brand.logoUrl}
                alt=""
                fill
                sizes="24px"
                className="object-cover"
              />
            </span>
          ) : null}
          <span className="font-medium tracking-tight">
            {tenant.brand.name}
          </span>
        </Link>
        <span className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
          Kitchen
        </span>
      </div>
    </header>
  )
}
