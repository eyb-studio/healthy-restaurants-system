"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@workspace/ui/lib/utils"

import { useTenant } from "@/components/tenant-provider"

const OWNER_PREFIXES = new Set([
  "dashboard",
  "menu",
  "packages",
  "billing",
  "kitchen",
  "orders",
  "suppliers",
  "schedule",
])

export function PanelToggle({ className }: { className?: string }) {
  const tenant = useTenant()
  const pathname = usePathname()
  const tail = pathname.startsWith(`/${tenant.id}`)
    ? pathname.slice(tenant.id.length + 1)
    : ""
  const firstSeg = tail.split("/").filter(Boolean)[0]
  const isOwner = firstSeg ? OWNER_PREFIXES.has(firstSeg) : false

  return (
    <div
      role="tablist"
      aria-label="Switch panel"
      className={cn(
        "border-border bg-muted/40 inline-flex h-7 items-center rounded-full border p-0.5 text-xs print:hidden",
        className
      )}
    >
      <PanelLink href={`/${tenant.id}`} active={!isOwner}>
        Customer
      </PanelLink>
      <PanelLink href={`/${tenant.id}/dashboard`} active={isOwner}>
        Owner
      </PanelLink>
    </div>
  )
}

function PanelLink({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      role="tab"
      aria-selected={active}
      className={cn(
        "rounded-full px-3 py-0.5 transition-colors",
        active
          ? "bg-background text-foreground shadow-sm font-medium"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </Link>
  )
}
