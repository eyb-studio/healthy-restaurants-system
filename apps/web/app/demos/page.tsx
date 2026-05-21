import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { listTenants } from "@/lib/tenants/registry"

export default function DemosPage() {
  const tenants = listTenants()

  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col gap-10 px-6 py-16">
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground text-xs tracking-widest uppercase">
          Healthy Restaurant System
        </p>
        <h1 className="text-3xl font-medium tracking-tight">Demos</h1>
        <p className="text-muted-foreground max-w-prose">
          Pick a tenant to jump into its experience. Each demo is fully
          white-labeled — brand, accent color, menu, prices, mock data.
        </p>
      </header>

      <ul className="flex flex-col gap-3">
        {tenants.map((tenant) => (
          <li key={tenant.id}>
            <Link
              href={`/${tenant.id}`}
              className="group border-border hover:bg-muted/50 flex items-center gap-4 rounded-xl border p-4 transition-colors"
            >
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
                <p className="truncate text-base font-medium">
                  {tenant.brand.name}
                </p>
                <p className="text-muted-foreground truncate text-sm">
                  {tenant.brand.tagline}
                </p>
              </div>
              <ArrowUpRight className="text-muted-foreground group-hover:text-foreground size-4 shrink-0 transition-colors" />
            </Link>
          </li>
        ))}
      </ul>

      <footer className="text-muted-foreground mt-auto text-xs">
        Prototype · frontend only · state resets on refresh
      </footer>
    </main>
  )
}
