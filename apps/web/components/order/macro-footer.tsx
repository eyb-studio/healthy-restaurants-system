"use client"

import { cn } from "@workspace/ui/lib/utils"

import { useAnimatedNumber } from "./use-animated-number"

type Macros = {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export function MacroFooter({
  macros,
  label,
  className,
}: {
  macros: Macros
  label?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "border-border/70 bg-background/90 sticky bottom-0 z-20 border-t backdrop-blur-md",
        className
      )}
    >
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-3 md:px-10">
        <span className="text-muted-foreground hidden text-xs font-medium tracking-[0.18em] uppercase sm:inline">
          {label ?? "Per day average"}
        </span>
        <ul className="flex flex-1 items-center justify-end gap-5 sm:gap-8">
          <MacroStat
            value={macros.kcal}
            unit="kcal"
            label="Calories"
            color="var(--brand-tertiary)"
          />
          <MacroStat
            value={macros.protein}
            unit="g"
            label="Protein"
            color="var(--brand-accent)"
          />
          <MacroStat
            value={macros.carbs}
            unit="g"
            label="Carbs"
            color="var(--brand-secondary)"
          />
          <MacroStat
            value={macros.fat}
            unit="g"
            label="Fat"
            color="var(--muted-foreground)"
          />
        </ul>
      </div>
    </div>
  )
}

function MacroStat({
  value,
  unit,
  label,
  color,
}: {
  value: number
  unit: string
  label: string
  color: string
}) {
  const animated = useAnimatedNumber(value)
  return (
    <li className="flex items-baseline gap-1.5">
      <span aria-hidden className="size-1.5 rounded-full" style={{ background: color }} />
      <span className="text-foreground tabular-nums text-base font-medium">
        {Math.round(animated).toLocaleString()}
      </span>
      <span className="text-muted-foreground text-xs">
        {unit}
        <span className="ml-1 hidden sm:inline">{label.toLowerCase()}</span>
      </span>
    </li>
  )
}
