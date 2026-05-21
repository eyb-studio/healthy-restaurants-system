"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight, Sliders, Wand2 } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

import { useTenant, useTenantCustomize } from "@/components/tenant-provider"
import { ThemeToggle } from "@/components/theme-toggle"
import { listTenants } from "@/lib/tenants/registry"

type Link = { href: string; label: string }

export function DemoSwitcher() {
  const tenant = useTenant()
  const { isPlaceholder, openCustomize } = useTenantCustomize()
  const pathname = usePathname()
  const tenants = React.useMemo(() => listTenants(), [])
  const [open, setOpen] = React.useState(false)
  const popRef = React.useRef<HTMLDivElement | null>(null)
  const btnRef = React.useRef<HTMLButtonElement | null>(null)

  React.useEffect(() => {
    if (!open) return

    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node | null
      if (popRef.current?.contains(target ?? null)) return
      if (btnRef.current?.contains(target ?? null)) return
      setOpen(false)
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }

    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  React.useEffect(() => {
    setOpen(false)
  }, [pathname])

  const customerLinks: Link[] = [
    { href: `/${tenant.id}`, label: "Landing" },
    { href: `/${tenant.id}/order`, label: "Order" },
    { href: `/${tenant.id}/account/login`, label: "Login" },
    { href: `/${tenant.id}/account`, label: "Portal" },
  ]
  const ownerLinks: Link[] = [
    { href: `/${tenant.id}/dashboard`, label: "Dashboard" },
    { href: `/${tenant.id}/menu`, label: "Menu" },
    { href: `/${tenant.id}/packages`, label: "Packages" },
    { href: `/${tenant.id}/kitchen`, label: "Kitchen" },
    { href: `/${tenant.id}/billing`, label: "Billing" },
  ]

  return (
    <div className="fixed right-4 bottom-4 z-50 print:hidden">
      {open ? (
        <div
          ref={popRef}
          role="dialog"
          aria-label="Demo switcher"
          className="bg-popover text-popover-foreground border-border absolute right-0 bottom-12 w-72 origin-bottom-right rounded-xl border p-3 shadow-lg backdrop-blur-md"
        >
          <Section title="Customer">
            {customerLinks.map((link) => (
              <MenuLink
                key={link.href}
                href={link.href}
                active={pathname === link.href}
              >
                {link.label}
              </MenuLink>
            ))}
          </Section>
          <Section title="Owner">
            {ownerLinks.map((link) => (
              <MenuLink
                key={link.href}
                href={link.href}
                active={
                  pathname === link.href ||
                  pathname.startsWith(`${link.href}/`)
                }
              >
                {link.label}
              </MenuLink>
            ))}
          </Section>
          <Section title="Tenant">
            {tenants.map((t) => {
              const swapped = swapTenantInPath(pathname, tenant.id, t.id)
              return (
                <MenuLink
                  key={t.id}
                  href={swapped}
                  active={t.id === tenant.id}
                >
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className="size-2 rounded-full"
                      style={{ background: t.brand.accentColor }}
                    />
                    {t.brand.name}
                  </span>
                </MenuLink>
              )
            })}
          </Section>
          {isPlaceholder ? (
            <div className="border-border mt-2 border-t pt-2">
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  openCustomize()
                }}
                className="hover:bg-muted flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Sliders className="size-3.5" />
                  Customize this demo
                </span>
                <ChevronRight className="text-muted-foreground size-3" />
              </button>
            </div>
          ) : null}
          <div className="border-border mt-2 flex items-center justify-between border-t pt-2">
            <span className="text-muted-foreground text-xs">Theme</span>
            <ThemeToggle />
          </div>
        </div>
      ) : null}

      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Demo switcher"
        className={cn(
          "border-border bg-background/80 text-muted-foreground hover:text-foreground hover:bg-background flex size-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition-opacity",
          open ? "opacity-100" : "opacity-40 hover:opacity-100"
        )}
      >
        <Wand2 className="size-4" />
      </button>
    </div>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="mb-2 last:mb-0">
      <p className="text-muted-foreground px-2 pb-1 text-[10px] font-medium tracking-widest uppercase">
        {title}
      </p>
      <div className="flex flex-col">{children}</div>
    </div>
  )
}

function MenuLink({
  href,
  active,
  children,
}: {
  href: string
  active?: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group hover:bg-muted flex items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors",
        active && "bg-muted text-foreground font-medium"
      )}
    >
      <span>{children}</span>
      <ChevronRight className="text-muted-foreground size-3 opacity-0 transition-opacity group-hover:opacity-100" />
    </Link>
  )
}

function swapTenantInPath(
  pathname: string,
  currentSlug: string,
  nextSlug: string
): string {
  if (pathname === `/${currentSlug}`) return `/${nextSlug}`
  if (pathname.startsWith(`/${currentSlug}/`)) {
    return `/${nextSlug}${pathname.slice(currentSlug.length + 1)}`
  }
  return `/${nextSlug}`
}
