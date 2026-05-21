import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@workspace/ui/lib/utils"

export const cardVariants = cva(
  "bg-card text-card-foreground border-border rounded-2xl border",
  {
    variants: {
      variant: {
        default:
          "shadow-[0_1px_2px_rgb(0_0_0/0.04),0_2px_6px_-2px_rgb(0_0_0/0.05)] dark:shadow-[0_1px_2px_rgb(0_0_0/0.35),0_2px_6px_-2px_rgb(0_0_0/0.4)]",
        elevated:
          "shadow-[0_1px_2px_rgb(0_0_0/0.05),0_4px_10px_-3px_rgb(0_0_0/0.07)] dark:shadow-[0_1px_2px_rgb(0_0_0/0.4),0_4px_10px_-3px_rgb(0_0_0/0.45)]",
        interactive:
          "shadow-[0_1px_2px_rgb(0_0_0/0.04),0_2px_6px_-2px_rgb(0_0_0/0.05)] dark:shadow-[0_1px_2px_rgb(0_0_0/0.35),0_2px_6px_-2px_rgb(0_0_0/0.4)] transition-all hover:-translate-y-0.5 hover:shadow-[0_2px_3px_rgb(0_0_0/0.06),0_5px_12px_-3px_rgb(0_0_0/0.09)] dark:hover:shadow-[0_2px_3px_rgb(0_0_0/0.45),0_5px_12px_-3px_rgb(0_0_0/0.5)]",
        flat: "",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Card({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardVariants>) {
  return (
    <div
      data-slot="card"
      data-variant={variant ?? "default"}
      className={cn(cardVariants({ variant, className }))}
      {...props}
    />
  )
}

function CardHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex flex-col gap-1.5 px-5 pt-5", className)}
      {...props}
    />
  )
}

function CardTitle({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-title"
      className={cn("text-base font-medium tracking-tight", className)}
      {...props}
    />
  )
}

function CardDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

function CardContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("flex flex-col gap-3 px-5 py-5", className)}
      {...props}
    />
  )
}

function CardFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-5 pb-5", className)}
      {...props}
    />
  )
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter }
