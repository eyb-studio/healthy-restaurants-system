"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowUpRight, Check, Copy } from "lucide-react"

import type { Tenant } from "@/lib/tenants/types"
import { listTenants } from "@/lib/tenants/registry"
import { SUPER_KEY } from "@/lib/env"

const STORAGE_KEY = "demosUnlock"

export default function DemosPage() {
  return (
    <React.Suspense fallback={<div className="min-h-svh" />}>
      <DemosPageInner />
    </React.Suspense>
  )
}

function DemosPageInner() {
  const searchParams = useSearchParams()
  const [unlocked, setUnlocked] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    if (!SUPER_KEY) {
      setUnlocked(false)
      return
    }
    const urlKey = searchParams.get("key")
    let stored: string | null = null
    try {
      stored = window.localStorage.getItem(STORAGE_KEY)
    } catch {}

    if (urlKey === SUPER_KEY) {
      try {
        window.localStorage.setItem(STORAGE_KEY, SUPER_KEY)
      } catch {}
      setUnlocked(true)
      return
    }
    if (stored === SUPER_KEY) {
      setUnlocked(true)
      return
    }
    setUnlocked(false)
  }, [searchParams])

  if (unlocked === null) return <div className="min-h-svh" />
  if (!unlocked) return <div className="min-h-svh" />
  return <ControlPanel />
}

function ControlPanel() {
  const tenants = React.useMemo(() => listTenants(), [])

  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col gap-10 px-6 py-16">
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground text-xs tracking-widest uppercase">
          Control panel
        </p>
        <h1 className="text-3xl font-medium tracking-tight">Demos</h1>
        <p className="text-muted-foreground max-w-prose">
          Share each tenant&apos;s gated link below. The link unlocks only
          their demo — they cannot see other tenants. Tenants without a key
          are ungated for development.
        </p>
      </header>

      <ul className="flex flex-col gap-3">
        {tenants.map((tenant) => (
          <TenantCard key={tenant.id} tenant={tenant} />
        ))}
      </ul>

      <footer className="text-muted-foreground mt-auto text-xs">
        Prototype · frontend only · state resets on refresh
      </footer>
    </main>
  )
}

function TenantCard({ tenant }: { tenant: Tenant }) {
  const [origin, setOrigin] = React.useState("")
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  const relativeUrl = tenant.demoKey
    ? `/${tenant.id}?demo=${tenant.demoKey}`
    : `/${tenant.id}`
  const shareUrl = origin ? `${origin}${relativeUrl}` : relativeUrl

  function copy() {
    if (!origin) return
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <li className="border-border flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center">
      <span
        aria-hidden
        className="bg-muted relative size-12 shrink-0 overflow-hidden rounded-lg"
        style={
          tenant.brand.logoUrl
            ? undefined
            : { background: tenant.brand.accentColor }
        }
      >
        {tenant.brand.logoUrl ? (
          <Image
            src={tenant.brand.logoUrl}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        ) : null}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-medium">{tenant.brand.name}</p>
        <p className="text-muted-foreground truncate font-mono text-xs">
          {tenant.demoKey ?? "no key — ungated"}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={copy}
          disabled={!origin}
          className="border-border hover:bg-muted text-muted-foreground hover:text-foreground inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors disabled:opacity-50"
          title="Copy share link"
        >
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {copied ? "Copied" : "Copy link"}
        </button>
        <Link
          href={relativeUrl}
          className="border-border hover:bg-muted text-muted-foreground hover:text-foreground inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors"
        >
          Open
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </li>
  )
}
