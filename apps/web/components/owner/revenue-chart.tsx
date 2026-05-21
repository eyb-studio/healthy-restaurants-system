import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import type { Tenant } from "@/lib/tenants/types"

const WIDTH = 1000
const HEIGHT = 220
const PAD_X = 8
const PAD_TOP = 12
const PAD_BOTTOM = 8

export function RevenueChart({ tenant }: { tenant: Tenant }) {
  const points = tenant.mock.revenueHistory
  if (points.length === 0) return null

  const min = Math.min(...points.map((p) => p.amount))
  const max = Math.max(...points.map((p) => p.amount))
  const span = max - min || 1
  const n = points.length

  const coords = points.map((p, i) => {
    const x = PAD_X + ((WIDTH - PAD_X * 2) * i) / (n - 1)
    const y =
      PAD_TOP +
      (HEIGHT - PAD_TOP - PAD_BOTTOM) * (1 - (p.amount - min) / span)
    return { x, y }
  })

  const linePath = smoothPath(coords)
  const areaPath = `${linePath} L ${coords[coords.length - 1]!.x} ${HEIGHT - PAD_BOTTOM} L ${coords[0]!.x} ${HEIGHT - PAD_BOTTOM} Z`

  const total = points.reduce((acc, p) => acc + p.amount, 0)
  const currency = new Intl.NumberFormat(tenant.locale, {
    style: "currency",
    currency: tenant.currency,
    maximumFractionDigits: 0,
  })

  const firstDate = formatShort(points[0]!.date)
  const lastDate = formatShort(points[n - 1]!.date)

  return (
    <div
      className={cn(
        cardVariants({ variant: "default" }),
        "flex flex-col gap-4 p-5"
      )}
    >
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
            Revenue · last {n} days
          </p>
          <p className="text-2xl font-medium tracking-tight tabular-nums md:text-3xl">
            {currency.format(total)}
          </p>
        </div>
        <div className="text-muted-foreground flex flex-col items-end text-xs tabular-nums">
          <span>high {currency.format(max)}</span>
          <span>low {currency.format(min)}</span>
        </div>
      </div>

      <div
        className="text-[color:var(--brand-accent)] dark:text-[color:var(--brand-secondary,var(--brand-accent))] w-full"
        style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
      >
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="size-full"
          aria-hidden
        >
          <defs>
            <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#revenue-fill)" />
          <path
            d={linePath}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div className="text-muted-foreground flex justify-between text-[10px] tracking-wider uppercase">
        <span>{firstDate}</span>
        <span>{lastDate}</span>
      </div>
    </div>
  )
}

function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ""
  if (points.length === 1) return `M ${points[0]!.x} ${points[0]!.y}`

  const tension = 0.2
  let d = `M ${points[0]!.x} ${points[0]!.y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]!
    const p1 = points[i]!
    const p2 = points[i + 1]!
    const p3 = points[i + 2] ?? p2
    const cp1x = p1.x + (p2.x - p0.x) * tension
    const cp1y = p1.y + (p2.y - p0.y) * tension
    const cp2x = p2.x - (p3.x - p1.x) * tension
    const cp2y = p2.y - (p3.y - p1.y) * tension
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
  }
  return d
}

function formatShort(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`)
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  })
}
