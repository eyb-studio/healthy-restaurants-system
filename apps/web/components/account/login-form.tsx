"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, Loader2, Mail } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { AutoFillButton } from "@/components/order/auto-fill-button"
import { PanelToggle } from "@/components/panel-toggle"
import type { Tenant } from "@/lib/tenants/types"

export function LoginForm({
  tenant,
  demoEmail,
}: {
  tenant: Tenant
  demoEmail: string
}) {
  const router = useRouter()
  const [email, setEmail] = React.useState("")
  const [sent, setSent] = React.useState(false)

  React.useEffect(() => {
    if (!sent) return
    const id = window.setTimeout(() => {
      router.replace(`/${tenant.id}/account`)
    }, 1400)
    return () => window.clearTimeout(id)
  }, [sent, router, tenant.id])

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <header className="border-border/60 sticky top-0 z-30 border-b backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-3 md:px-10">
          <Link
            href={`/${tenant.id}`}
            className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm transition-colors"
          >
            <ArrowLeft className="size-4" />
            {tenant.brand.logoUrl ? (
              <span className="relative size-6 overflow-hidden rounded-full">
                <Image
                  src={tenant.brand.logoUrl}
                  alt=""
                  fill
                  sizes="24px"
                  className="object-cover"
                />
              </span>
            ) : null}
            <span className="font-medium tracking-tight">
              {tenant.brand.name}
            </span>
          </Link>
          <PanelToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
        <div className="flex flex-col gap-3 pb-7">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
            Sign in
          </p>
          <h1 className="text-3xl font-medium tracking-tight">Welcome back.</h1>
          <p className="text-muted-foreground text-sm">
            We&apos;ll email you a one-tap link. No passwords, ever.
          </p>
        </div>

        <div
          className={cn(
            cardVariants({ variant: "elevated" }),
            "flex flex-col gap-5 p-6"
          )}
        >
          {sent ? (
            <SentState email={email} />
          ) : (
            <FormState
              email={email}
              onChange={setEmail}
              onSubmit={() => setSent(true)}
              onAutoFill={() => setEmail(demoEmail)}
              hasDemoEmail={Boolean(demoEmail)}
            />
          )}
        </div>

        <p className="text-muted-foreground pt-5 text-center text-xs">
          New here?{" "}
          <Link
            href={`/${tenant.id}/order`}
            className="text-foreground hover:underline"
          >
            Start a plan →
          </Link>
        </p>
      </main>
    </div>
  )
}

function FormState({
  email,
  onChange,
  onSubmit,
  onAutoFill,
  hasDemoEmail,
}: {
  email: string
  onChange: (v: string) => void
  onSubmit: () => void
  onAutoFill: () => void
  hasDemoEmail: boolean
}) {
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (email) onSubmit()
      }}
    >
      <div className="flex items-center justify-between">
        <label
          htmlFor="email"
          className="text-muted-foreground text-xs font-medium"
        >
          Email
        </label>
        {hasDemoEmail ? <AutoFillButton onClick={onAutoFill} /> : null}
      </div>
      <input
        id="email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => onChange(e.target.value)}
        placeholder="you@email.com"
        className="bg-background placeholder:text-muted-foreground/60 focus-visible:border-foreground/40 focus-visible:ring-foreground/20 border-border w-full rounded-lg border px-3 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
      />
      <Button type="submit" size="lg" disabled={!email}>
        Send me a link
        <ArrowRight className="size-4" data-icon="inline-end" />
      </Button>
    </form>
  )
}

function SentState({ email }: { email: string }) {
  return (
    <div className="flex flex-col items-start gap-3 py-1">
      <span
        aria-hidden
        className="inline-flex size-10 items-center justify-center rounded-full"
        style={{
          background: "var(--brand-secondary, var(--brand-accent))",
          color: "#0F0F0F",
        }}
      >
        <Mail className="size-5" />
      </span>
      <p className="text-base font-medium tracking-tight">Check your email.</p>
      <p className="text-muted-foreground text-sm">
        We sent a link to{" "}
        <span className="text-foreground font-medium">{email}</span>. Tap it
        and you&apos;re in.
      </p>
      <p className="text-muted-foreground inline-flex items-center gap-2 pt-1 text-xs">
        <Loader2 className="size-3 animate-spin" />
        Opening your portal…
      </p>
    </div>
  )
}
