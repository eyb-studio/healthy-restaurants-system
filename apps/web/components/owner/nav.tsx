"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Boxes,
  ChefHat,
  CreditCard,
  LayoutDashboard,
  Utensils,
} from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

import type { Tenant } from "@/lib/tenants/types"

export function OwnerNav({ tenant }: { tenant: Tenant }) {
  const pathname = usePathname()
  const tabs = [
    {
      href: `/${tenant.id}/dashboard`,
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    { href: `/${tenant.id}/menu`, label: "Menu", icon: Utensils },
    { href: `/${tenant.id}/packages`, label: "Packages", icon: Boxes },
    { href: `/${tenant.id}/kitchen`, label: "Kitchen", icon: ChefHat },
    { href: `/${tenant.id}/billing`, label: "Billing", icon: CreditCard },
  ]

  return (
    <header className="border-border/60 bg-background/85 sticky top-0 z-30 border-b backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-6 py-3 md:px-10">
        <Link
          href={`/${tenant.id}/dashboard`}
          className="flex items-center gap-2.5"
          aria-label={tenant.brand.name}
        >
          {tenant.brand.logoUrl ? (
            <span className="relative size-7 overflow-hidden rounded-full">
              <Image
                src={tenant.brand.logoUrl}
                alt=""
                fill
                sizes="28px"
                className="object-cover"
                priority
              />
            </span>
          ) : (
            <span
              aria-hidden
              className="size-7 rounded-full"
              style={{ background: tenant.brand.accentColor }}
            />
          )}
          <span className="text-sm font-semibold tracking-tight">
            {tenant.brand.name}
          </span>
          <span className="border-border text-muted-foreground hidden rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase sm:inline">
            Owner
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {tabs.map((tab) => {
            const active =
              pathname === tab.href || pathname.startsWith(`${tab.href}/`)
            const Icon = tab.icon
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
