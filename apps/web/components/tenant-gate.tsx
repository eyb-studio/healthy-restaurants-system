"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

const STORAGE_PREFIX = "tenantUnlock:"

type Status = "checking" | "unlocked" | "blocked"

export function TenantGate({
  tenantSlug,
  tenantName,
  demoKey,
  children,
}: {
  tenantSlug: string
  tenantName: string
  demoKey: string | undefined
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [status, setStatus] = React.useState<Status>(
    demoKey ? "checking" : "unlocked"
  )

  React.useEffect(() => {
    if (!demoKey) {
      setStatus("unlocked")
      return
    }

    const storageKey = `${STORAGE_PREFIX}${tenantSlug}`
    const urlKey = searchParams.get("demo")
    let stored: string | null = null
    try {
      stored = window.localStorage.getItem(storageKey)
    } catch {}

    if (urlKey === demoKey) {
      try {
        window.localStorage.setItem(storageKey, demoKey)
      } catch {}
      setStatus("unlocked")
      const params = new URLSearchParams(searchParams.toString())
      params.delete("demo")
      const query = params.toString()
      router.replace(query ? `${pathname}?${query}` : pathname)
      return
    }

    if (stored === demoKey) {
      setStatus("unlocked")
      return
    }

    setStatus("blocked")
    if (pathname !== `/${tenantSlug}`) {
      router.replace(`/${tenantSlug}`)
    } else if (urlKey) {
      const params = new URLSearchParams(searchParams.toString())
      params.delete("demo")
      const query = params.toString()
      router.replace(query ? `${pathname}?${query}` : pathname)
    }
  }, [demoKey, tenantSlug, searchParams, pathname, router])

  if (status === "unlocked") return <>{children}</>

  if (status === "blocked") {
    return (
      <main className="mx-auto flex min-h-svh max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-muted-foreground text-xs tracking-widest uppercase">
          {tenantName}
        </p>
        <h1 className="text-xl font-medium tracking-tight">
          This demo link is expired
        </h1>
        <p className="text-muted-foreground text-sm">
          Contact your account manager to receive an updated link.
        </p>
      </main>
    )
  }

  return <div aria-hidden className="min-h-svh" />
}
