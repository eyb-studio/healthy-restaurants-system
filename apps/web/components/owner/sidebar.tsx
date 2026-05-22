"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Boxes,
  Calendar,
  ChefHat,
  CreditCard,
  LayoutDashboard,
  Receipt,
  Truck,
  Utensils,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@workspace/ui/components/sidebar"

import type { Tenant } from "@/lib/tenants/types"

export function OwnerSidebar({ tenant }: { tenant: Tenant }) {
  const pathname = usePathname()
  const items = [
    {
      href: `/${tenant.id}/dashboard`,
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    { href: `/${tenant.id}/orders`, label: "Orders", icon: Receipt },
    { href: `/${tenant.id}/menu`, label: "Menu", icon: Utensils },
    { href: `/${tenant.id}/schedule`, label: "Schedule", icon: Calendar },
    { href: `/${tenant.id}/packages`, label: "Packages", icon: Boxes },
    { href: `/${tenant.id}/suppliers`, label: "Suppliers", icon: Truck },
    { href: `/${tenant.id}/kitchen`, label: "Kitchen", icon: ChefHat },
    { href: `/${tenant.id}/billing`, label: "Billing", icon: CreditCard },
  ]

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              tooltip={tenant.brand.name}
              className="data-[state=collapsed]:px-2!"
            >
              <Link
                href={`/${tenant.id}/dashboard`}
                aria-label={tenant.brand.name}
              >
                {tenant.brand.logoUrl ? (
                  <span className="relative size-7 shrink-0 overflow-hidden rounded-full">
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
                    className="size-7 shrink-0 rounded-full"
                    style={{ background: tenant.brand.accentColor }}
                  />
                )}
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold tracking-tight">
                    {tenant.brand.name}
                  </span>
                  <span className="text-muted-foreground truncate text-[10px] font-medium tracking-wider uppercase">
                    Owner
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`)
                const Icon = item.icon
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.label}
                    >
                      <Link href={item.href}>
                        <Icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter />
    </Sidebar>
  )
}
