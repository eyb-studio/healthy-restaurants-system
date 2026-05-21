"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Printer } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

import type { Tenant } from "@/lib/tenants/types"

import { LabelCard } from "./label-card"
import type { Label } from "./utils"

export function LabelsView({
  tenant,
  labels,
}: {
  tenant: Tenant
  labels: Label[]
}) {
  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background: white !important;
          }
        }
      `}</style>

      <header className="border-border/60 sticky top-0 z-30 border-b backdrop-blur-md print:hidden">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-3 md:px-10">
          <Link
            href={`/${tenant.id}/kitchen`}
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
            <span className="font-medium tracking-tight">Kitchen labels</span>
          </Link>

          <Button
            onClick={() => window.print()}
            disabled={labels.length === 0}
          >
            <Printer className="size-3.5" data-icon="inline-start" />
            Print {labels.length} {labels.length === 1 ? "label" : "labels"}
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8 md:px-10 print:max-w-none print:gap-3 print:px-0 print:py-0">
        <section className="flex flex-col gap-2 print:hidden">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
            {tenant.brand.name} · Today&apos;s prep
          </p>
          <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
            {labels.length} personalized labels
          </h1>
          <p className="text-muted-foreground max-w-prose text-sm">
            Each label is branded with {tenant.brand.name}, named for the
            customer, and shows the meal&apos;s calories and macros.
            Auto-substituted meals are flagged. Hit print, peel, stick.
          </p>
        </section>

        {labels.length === 0 ? (
          <div className="border-border/60 flex flex-col items-center gap-2 rounded-2xl border border-dashed py-16 text-center">
            <Printer className="text-muted-foreground size-6" />
            <p className="text-base font-medium tracking-tight">
              Nothing to print today.
            </p>
            <p className="text-muted-foreground text-sm">
              No active customers need labels.
            </p>
          </div>
        ) : (
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2 print:gap-2">
            {labels.map((label) => (
              <li key={label.id}>
                <LabelCard label={label} tenant={tenant} />
              </li>
            ))}
          </ol>
        )}
      </main>
    </div>
  )
}
