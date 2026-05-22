import { notFound } from "next/navigation"

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"
import { TooltipProvider } from "@workspace/ui/components/tooltip"

import { OwnerSidebar } from "@/components/owner/sidebar"
import { PanelToggle } from "@/components/panel-toggle"
import { getTenant } from "@/lib/tenants/registry"

export default async function TenantPanelLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  return (
    <TooltipProvider>
      <SidebarProvider>
        <OwnerSidebar tenant={tenant} />
        <SidebarInset className="bg-background text-foreground">
          <header className="border-border/60 bg-background/85 sticky top-0 z-30 flex h-12 items-center gap-2 border-b px-4 backdrop-blur-md md:px-6">
            <SidebarTrigger className="-ms-1" />
            <PanelToggle className="ms-auto" />
          </header>
          {children}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
