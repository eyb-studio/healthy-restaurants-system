"use client"

import { cn } from "@workspace/ui/lib/utils"

export type ProgressStep = { id: string; label: string }

export function ProgressDots({
  steps,
  current,
  visited,
  onJump,
}: {
  steps: ProgressStep[]
  current: string
  visited: ReadonlySet<string>
  onJump?: (id: string) => void
}) {
  const currentIdx = steps.findIndex((s) => s.id === current)
  return (
    <ol className="flex items-center gap-3">
      {steps.map((s, i) => {
        const state: "active" | "done" | "upcoming" =
          s.id === current ? "active" : visited.has(s.id) ? "done" : "upcoming"
        return (
          <li key={s.id} className="flex items-center gap-3">
            <button
              type="button"
              onClick={
                onJump && state === "done" ? () => onJump(s.id) : undefined
              }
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
                  state === "upcoming" &&
                    "border-border text-muted-foreground border"
                )}
              >
                {i + 1}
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
            {i < steps.length - 1 ? (
              <span
                aria-hidden
                className={cn(
                  "h-px w-6 transition-colors",
                  i < currentIdx ? "bg-foreground/40" : "bg-border"
                )}
              />
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}
