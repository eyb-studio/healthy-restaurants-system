"use client"

import { cn } from "@workspace/ui/lib/utils"

import {
  type MacroStatus,
  type Macros,
  macroProgress,
  macroStatus,
} from "@/lib/macros"

import { useAnimatedNumber } from "./use-animated-number"

export function MacroFooter({
  macros,
  targets,
  label,
  className,
}: {
  macros: Macros
  targets?: Macros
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
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-1.5 px-6 py-3 md:px-10">
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted-foreground hidden text-xs font-medium tracking-[0.18em] uppercase sm:inline">
            {label ?? "Per day average"}
          </span>
          {targets ? (
            <span className="text-muted-foreground text-[10px] font-medium tracking-wider uppercase">
              vs daily target
            </span>
          ) : null}
        </div>
        <ul className="flex flex-1 items-stretch justify-end gap-4 sm:gap-6">
          <MacroStat
            actual={macros.kcal}
            target={targets?.kcal}
            unit="kcal"
            label="Calories"
            color="var(--brand-tertiary)"
          />
          <MacroStat
            actual={macros.protein}
            target={targets?.protein}
            unit="g"
            label="Protein"
            color="var(--brand-accent)"
          />
          <MacroStat
            actual={macros.carbs}
            target={targets?.carbs}
            unit="g"
            label="Carbs"
            color="var(--brand-secondary)"
          />
          <MacroStat
            actual={macros.fat}
            target={targets?.fat}
            unit="g"
            label="Fat"
            color="var(--muted-foreground)"
          />
        </ul>
      </div>
    </div>
  )
}

const STATUS_CLASS: Record<MacroStatus, { bar: string; text: string }> = {
  under: {
    bar: "bg-amber-500/70",
    text: "text-amber-700 dark:text-amber-300",
  },
  on: {
    bar: "bg-emerald-500/80",
    text: "text-emerald-700 dark:text-emerald-300",
  },
  over: {
    bar: "bg-red-500/80",
    text: "text-red-700 dark:text-red-300",
  },
}

function MacroStat({
  actual,
  target,
  unit,
  label,
  color,
}: {
  actual: number
  target?: number
  unit: string
  label: string
  color: string
}) {
  const animated = useAnimatedNumber(actual)
  const hasTarget = typeof target === "number" && target > 0
  const status: MacroStatus | null = hasTarget
    ? macroStatus(actual, target)
    : null
  const pct = hasTarget ? macroProgress(actual, target) : null
  const palette = status ? STATUS_CLASS[status] : null

  return (
    <li className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-none">
      <div className="flex items-baseline gap-1.5">
        <span
          aria-hidden
          className="size-1.5 shrink-0 rounded-full"
          style={{ background: color }}
        />
        <span
          className={cn(
            "text-foreground tabular-nums text-base font-medium",
            palette?.text
          )}
        >
          {Math.round(animated).toLocaleString()}
        </span>
        {hasTarget ? (
          <span className="text-muted-foreground text-[10px] tabular-nums">
            / {Math.round(target).toLocaleString()}
          </span>
        ) : null}
        <span className="text-muted-foreground text-xs">
          {unit}
          <span className="ml-1 hidden sm:inline">{label.toLowerCase()}</span>
        </span>
      </div>
      {hasTarget && pct !== null && palette ? (
        <div className="bg-muted/70 relative h-1 w-full overflow-hidden rounded-full">
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-500 ease-out",
              palette.bar
            )}
            style={{ width: `${Math.min(100, pct)}%` }}
          />
          {pct > 100 ? (
            <span
              aria-hidden
              className="bg-red-500 absolute top-0 right-0 h-full w-px"
            />
          ) : null}
        </div>
      ) : null}
    </li>
  )
}
