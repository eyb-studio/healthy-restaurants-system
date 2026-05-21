"use client"

import { cn } from "@workspace/ui/lib/utils"

const STEPS = [
  { id: 1, label: "Package" },
  { id: 2, label: "Meals" },
  { id: 3, label: "Checkout" },
] as const

export function ProgressDots({
  step,
  onJump,
}: {
  step: number
  onJump?: (step: number) => void
}) {
  return (
    <ol className="flex items-center gap-3">
      {STEPS.map((s, i) => {
        const state =
          s.id === step ? "active" : s.id < step ? "done" : "upcoming"
        return (
          <li key={s.id} className="flex items-center gap-3">
            <button
              type="button"
              onClick={onJump && state === "done" ? () => onJump(s.id) : undefined}
              disabled={state !== "done"}
              className={cn(
                "flex items-center gap-2 text-xs transition-opacity",
                state === "done" && onJump && "hover:opacity-80",
                state === "upcoming" && "opacity-40"
              )}
              aria-current={state === "active" ? "step" : undefined}
            >
              <span
                className={cn(
                  "inline-flex size-5 items-center justify-center rounded-full font-mono text-[10px] transition-colors",
                  state === "active" && "bg-primary text-primary-foreground",
                  state === "done" &&
                    "border-foreground/40 text-foreground border",
                  state === "upcoming" && "border-border text-muted-foreground border"
                )}
              >
                {s.id}
              </span>
              <span
                className={cn(
                  "hidden font-medium tracking-wide uppercase sm:inline",
                  state === "active" && "text-foreground",
                  state !== "active" && "text-muted-foreground"
                )}
              >
                {s.label}
              </span>
            </button>
            {i < STEPS.length - 1 ? (
              <span
                aria-hidden
                className={cn(
                  "h-px w-6 transition-colors",
                  s.id < step ? "bg-foreground/40" : "bg-border"
                )}
              />
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}
