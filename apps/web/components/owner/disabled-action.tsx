"use client"

import * as React from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"

type Props = Omit<React.ComponentProps<typeof Button>, "disabled"> & {
  hint?: string
}

export function DisabledAction({
  children,
  hint = "Available in your full version",
  ...props
}: Props) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex" tabIndex={0}>
          <Button
            {...props}
            disabled
            aria-disabled="true"
            className={props.className}
          >
            {children}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent side="top">{hint}</TooltipContent>
    </Tooltip>
  )
}
