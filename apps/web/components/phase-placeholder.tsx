"use client"

import Link from "next/link"

import { Button } from "@workspace/ui/components/button"

import { useTenant } from "@/components/tenant-provider"

export function PhasePlaceholder({
  phase,
  title,
  description,
}: {
  phase: string
  title: string
  description: string
}) {
  const tenant = useTenant()

  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="flex max-w-lg flex-col items-start gap-4">
        <span
          className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium tracking-wide uppercase"
          style={{
            background: "var(--brand-accent)",
            color: "var(--brand-accent-foreground)",
          }}
        >
          {phase}
        </span>
        <h1 className="text-3xl font-medium tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
        <p className="text-muted-foreground text-sm">
          Tenant scope:{" "}
          <span className="text-foreground font-medium">
            {tenant.brand.name}
          </span>{" "}
          ·{" "}
          <span className="font-mono text-xs">{tenant.brand.accentColor}</span>
        </p>
        <Button variant="outline" asChild className="mt-2">
          <Link href={`/${tenant.id}`}>← Tenant home</Link>
        </Button>
      </div>
    </main>
  )
}
