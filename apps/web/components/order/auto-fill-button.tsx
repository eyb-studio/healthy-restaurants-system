"use client"

import { Play } from "lucide-react"

export function AutoFillButton({
  onClick,
  label = "Auto-fill demo",
}: {
  onClick: () => void
  label?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted/60 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors"
    >
      <Play className="size-3 fill-current" />
      {label}
    </button>
  )
}
