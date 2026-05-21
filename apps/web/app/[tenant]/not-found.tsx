import Link from "next/link"

import { Button } from "@workspace/ui/components/button"

export default function TenantNotFound() {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="flex max-w-md flex-col items-start gap-3">
        <p className="text-muted-foreground text-xs tracking-widest uppercase">
          404
        </p>
        <h1 className="text-2xl font-medium">Tenant not found</h1>
        <p className="text-muted-foreground">
          No restaurant is configured at this URL.
        </p>
        <Button asChild className="mt-2">
          <Link href="/demos">Back to demos</Link>
        </Button>
      </div>
    </main>
  )
}
