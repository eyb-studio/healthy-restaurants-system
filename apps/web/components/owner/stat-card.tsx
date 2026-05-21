import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import type { Stat } from "./stats"

export function StatCard({ stat }: { stat: Stat }) {
  const dot =
    stat.accent === "tertiary"
      ? "var(--brand-tertiary, var(--brand-accent))"
      : stat.accent === "secondary"
        ? "var(--brand-secondary, var(--brand-accent))"
        : "var(--brand-accent)"

  return (
    <div
      className={cn(
        cardVariants({ variant: "default" }),
        "flex min-w-0 flex-col gap-3 p-5"
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden
          className="size-2 shrink-0 rounded-full"
          style={{ background: dot }}
        />
        <p className="text-muted-foreground truncate text-xs font-medium tracking-[0.18em] uppercase">
          {stat.label}
        </p>
      </div>
      <p className="text-2xl font-medium tracking-tight tabular-nums break-words sm:text-3xl lg:text-4xl">
        {stat.value}
      </p>
      <p className="text-muted-foreground text-xs">{stat.hint}</p>
    </div>
  )
}
