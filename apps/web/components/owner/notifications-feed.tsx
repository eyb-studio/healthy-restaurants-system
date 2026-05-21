import { Mail, MessageCircle } from "lucide-react"

import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import type { NotificationPreview } from "@/lib/tenants/types"

export function NotificationsFeed({
  notifications,
}: {
  notifications: NotificationPreview[]
}) {
  return (
    <div
      className={cn(
        cardVariants({ variant: "default" }),
        "flex h-full min-w-0 flex-col gap-4 p-5"
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
          Recent notifications
        </p>
        <span className="text-muted-foreground text-[10px] tracking-wider uppercase">
          Sent automatically
        </span>
      </div>

      {notifications.length === 0 ? (
        <p className="text-muted-foreground text-sm">No notifications yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {notifications.map((n, i) => {
            const Icon = n.channel === "sms" ? MessageCircle : Mail
            return (
              <li
                key={`${n.to}-${i}`}
                className="border-border/60 flex gap-3 border-b pb-3 last:border-b-0 last:pb-0"
              >
                <span className="bg-muted text-muted-foreground inline-flex size-8 shrink-0 items-center justify-center rounded-full">
                  <Icon className="size-3.5" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-foreground truncate text-xs font-medium">
                      {n.to}
                    </span>
                    <span className="text-muted-foreground shrink-0 text-[10px] tracking-wider uppercase">
                      {n.channel}
                    </span>
                  </div>
                  {n.subject ? (
                    <p className="line-clamp-1 text-sm font-medium tracking-tight">
                      {n.subject}
                    </p>
                  ) : null}
                  <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
                    {n.body}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
