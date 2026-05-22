"use client"

import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

import {
  MacroCalculator,
  emptyMacroPlan,
} from "@/components/macro-calculator"
import type { CustomerMacroPlan } from "@/lib/macros"
import type { Package } from "@/lib/tenants/types"

export function StepMacros({
  pkg,
  value,
  onChange,
  onBack,
  onContinue,
}: {
  pkg: Package
  value: CustomerMacroPlan | null
  onChange: (next: CustomerMacroPlan) => void
  onBack: () => void
  onContinue: () => void
}) {
  const current = value ?? emptyMacroPlan()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10 md:px-10">
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.2em] uppercase">
          <Sparkles className="size-3.5" />
          Custom plan
        </p>
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
          Tell us your targets.
        </h1>
        <p className="text-muted-foreground max-w-prose text-sm">
          You picked <strong>{pkg.name}</strong>. We'll size every meal in
          this plan to hit your daily calories, protein, carbs and fat. Tweak
          anything — you stay in control, and you can edit again from your
          portal at any time.
        </p>
      </header>

      <MacroCalculator value={current} onChange={onChange} />

      <div className="flex items-center justify-between gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onBack}>
          <ArrowLeft className="size-4" data-icon="inline-start" />
          Back
        </Button>
        <Button size="lg" onClick={onContinue}>
          Continue
          <ArrowRight className="size-4" data-icon="inline-end" />
        </Button>
      </div>
    </div>
  )
}
