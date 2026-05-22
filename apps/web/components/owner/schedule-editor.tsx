"use client"

import * as React from "react"
import Image from "next/image"
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Plus,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@workspace/ui/components/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover"
import { cn } from "@workspace/ui/lib/utils"

import {
  useTenant,
  useTenantContentEditor,
} from "@/components/tenant-provider"
import { addIsoDays, lookupSchedule, todayIso } from "@/lib/schedule"
import type {
  MealItem,
  MealSlot,
  ScheduleEntry,
} from "@/lib/tenants/types"

const SLOTS: MealSlot[] = [
  "breakfast",
  "lunch",
  "extra",
  "dinner",
  "snack",
]
const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  extra: "Extra",
  dinner: "Dinner",
  snack: "Snack",
}
const WEEK_LENGTH = 7
const ROLLING_DAYS = 28

export function ScheduleEditor() {
  const tenant = useTenant()
  const { setSchedule } = useTenantContentEditor()

  // Rolling window starts at today. ← / → step by one week.
  const today = React.useMemo(() => todayIso(), [])
  const [weekOffset, setWeekOffset] = React.useState(0)

  // Local working copy — staged in component state, persisted to the tenant
  // (via localStorage override) on every change.
  const [local, setLocal] = React.useState<ScheduleEntry[]>(tenant.schedule)
  React.useEffect(() => {
    setLocal(tenant.schedule)
  }, [tenant.schedule])

  const startIso = React.useMemo(
    () => addIsoDays(today, weekOffset * WEEK_LENGTH),
    [today, weekOffset]
  )

  const dates = React.useMemo(
    () =>
      Array.from({ length: WEEK_LENGTH }, (_, i) => addIsoDays(startIso, i)),
    [startIso]
  )

  // The kitchen plans every possible slot; packages decide which subset
  // each customer actually receives.
  const activeSlots = SLOTS

  function commit(next: ScheduleEntry[]) {
    setLocal(next)
    setSchedule(next)
  }

  function getCell(date: string, slot: MealSlot): ScheduleEntry | undefined {
    return local.find((e) => e.date === date && e.slot === slot)
  }

  function setCellOptions(
    date: string,
    slot: MealSlot,
    optionIds: string[]
  ) {
    const existing = local.find((e) => e.date === date && e.slot === slot)
    if (existing) {
      const next = local.map((e) =>
        e.date === date && e.slot === slot ? { ...e, optionIds } : e
      )
      commit(next)
    } else {
      commit([...local, { date, slot, optionIds }])
    }
  }

  function replicateWeek() {
    // Copy this week's (date, slot) → next week's same weekday slot.
    const nextStart = addIsoDays(startIso, WEEK_LENGTH)
    const additions: ScheduleEntry[] = []
    const filtered = local.filter((e) => {
      // Drop any existing entries in the destination week so the copy wins.
      for (let i = 0; i < WEEK_LENGTH; i++) {
        if (e.date === addIsoDays(nextStart, i)) return false
      }
      return true
    })
    for (let i = 0; i < WEEK_LENGTH; i++) {
      const src = dates[i]!
      const dst = addIsoDays(nextStart, i)
      for (const slot of activeSlots) {
        const entry = local.find((e) => e.date === src && e.slot === slot)
        if (entry) {
          additions.push({ date: dst, slot, optionIds: [...entry.optionIds] })
        }
      }
    }
    commit([...filtered, ...additions])
  }

  function fillDayFromFallback(date: string) {
    // Materialise the fallback into actual entries so the day is no longer
    // marked as "auto-filled".
    const additions: ScheduleEntry[] = []
    for (const slot of activeSlots) {
      const exact = local.find((e) => e.date === date && e.slot === slot)
      if (exact) continue
      const lookup = lookupSchedule(local, date, slot)
      if (lookup.optionIds.length > 0) {
        additions.push({ date, slot, optionIds: [...lookup.optionIds] })
      }
    }
    if (additions.length > 0) commit([...local, ...additions])
  }

  const horizonEnd = addIsoDays(today, ROLLING_DAYS - 1)
  const horizonStart = addIsoDays(today, -7)
  const canGoBack =
    new Date(`${startIso}T00:00:00Z`) >
    new Date(`${horizonStart}T00:00:00Z`)
  const canGoForward =
    new Date(`${addIsoDays(startIso, WEEK_LENGTH - 1)}T00:00:00Z`) <
    new Date(`${horizonEnd}T00:00:00Z`)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setWeekOffset((w) => w - 1)}
            disabled={!canGoBack}
            aria-label="Previous week"
          >
            <ChevronLeft className="size-3.5" />
          </Button>
          <span className="text-sm font-medium tracking-tight tabular-nums">
            {formatIsoLong(startIso)} → {formatIsoLong(dates[6]!)}
          </span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setWeekOffset((w) => w + 1)}
            disabled={!canGoForward}
            aria-label="Next week"
          >
            <ChevronRight className="size-3.5" />
          </Button>
          {weekOffset !== 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setWeekOffset(0)}
            >
              <CalendarIcon
                className="size-3"
                data-icon="inline-start"
              />
              This week
            </Button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={replicateWeek}
          >
            <Copy className="size-3" data-icon="inline-start" />
            Replicate this week → next
          </Button>
        </div>
      </div>

      <div
        className={cn(
          cardVariants({ variant: "default" }),
          "overflow-x-auto p-0"
        )}
      >
        <div>
          <table className="w-full table-fixed border-collapse text-sm">
            <colgroup>
              <col style={{ width: "160px" }} />
              {activeSlots.map((slot) => (
                <col key={slot} style={{ minWidth: "240px" }} />
              ))}
            </colgroup>
            <thead className="bg-muted/95 sticky top-12 z-10 backdrop-blur-md">
              <tr>
                <th className="border-border/60 bg-muted/95 text-muted-foreground sticky left-0 z-20 border-b border-r px-4 py-3 text-left text-[11px] font-medium tracking-wider uppercase backdrop-blur-md">
                  Date
                </th>
                {activeSlots.map((slot) => (
                  <th
                    key={slot}
                    className="border-border/60 text-muted-foreground border-b border-r px-4 py-3 text-left text-[11px] font-medium tracking-wider uppercase last:border-r-0"
                  >
                    {SLOT_LABELS[slot]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dates.map((date) => {
                const isToday = date === today
                const isPast =
                  new Date(`${date}T00:00:00Z`) <
                  new Date(`${today}T00:00:00Z`)
                // Day is "auto-filled" if EVERY slot resolves via fallback.
                const dayHasAnyExact = activeSlots.some((slot) =>
                  Boolean(getCell(date, slot))
                )
                return (
                  <tr key={date}>
                    <th
                      className={cn(
                        "border-border/60 sticky left-0 z-10 border-b border-r px-4 py-3 text-left text-sm font-medium tabular-nums align-top",
                        isPast ? "bg-muted/30" : "bg-background",
                        isToday && "text-foreground"
                      )}
                    >
                      <span className="flex flex-col gap-1">
                        <span
                          className={cn(
                            "text-[11px] tracking-wider uppercase",
                            isToday
                              ? "text-foreground/80"
                              : "text-muted-foreground"
                          )}
                        >
                          {weekdayLabel(date)}
                          {isToday ? " · Today" : ""}
                        </span>
                        <span>{formatIsoShort(date)}</span>
                        {!dayHasAnyExact ? (
                          <button
                            type="button"
                            onClick={() => fillDayFromFallback(date)}
                            className="text-muted-foreground hover:text-foreground mt-0.5 inline-flex items-center gap-1 text-[10px] underline-offset-2 hover:underline"
                          >
                            <Sparkles className="size-2.5" />
                            Pin auto-fill
                          </button>
                        ) : null}
                      </span>
                    </th>
                    {activeSlots.map((slot) => {
                      const cell = getCell(date, slot)
                      const fallback = !cell
                        ? lookupSchedule(local, date, slot)
                        : null
                      const optionIds = cell?.optionIds ?? fallback?.optionIds ?? []
                      return (
                        <td
                          key={slot}
                          className="border-border/60 border-b border-r p-3 align-top last:border-r-0"
                        >
                          <Cell
                            optionIds={optionIds}
                            menu={tenant.menu}
                            isFallback={!cell && optionIds.length > 0}
                            fallbackDate={fallback?.fallbackDate}
                            onChange={(next) =>
                              setCellOptions(date, slot, next)
                            }
                          />
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-muted-foreground text-xs">
        Dashed border = filled automatically from an earlier date. Click{" "}
        <span className="text-foreground font-medium">Pin auto-fill</span> to
        lock that day to its current picks.
      </p>
    </div>
  )
}

function Cell({
  optionIds,
  menu,
  isFallback,
  fallbackDate,
  onChange,
}: {
  optionIds: string[]
  menu: MealItem[]
  isFallback: boolean
  fallbackDate?: string
  onChange: (next: string[]) => void
}) {
  const [pickerOpen, setPickerOpen] = React.useState(false)
  const addedIds = React.useMemo(() => new Set(optionIds), [optionIds])

  if (optionIds.length === 0 && !isFallback) {
    return (
      <div className="flex flex-wrap items-center gap-1">
        <AddButton
          open={pickerOpen}
          setOpen={setPickerOpen}
          menu={menu}
          addedIds={addedIds}
          onAdd={(id) => onChange([...optionIds, id])}
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5 rounded-md p-1",
        isFallback &&
          "border-foreground/15 border border-dashed bg-muted/40"
      )}
      title={
        isFallback && fallbackDate
          ? `Auto-filled from ${formatIsoShort(fallbackDate)}`
          : undefined
      }
    >
      {optionIds.map((id) => {
        const meal = menu.find((m) => m.id === id)
        return (
          <span
            key={id}
            className={cn(
              "bg-muted text-foreground inline-flex max-w-[200px] items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-1 text-xs",
              !meal && "border-amber-500/40 bg-amber-500/10",
              isFallback && "opacity-70"
            )}
            title={meal?.name ?? id}
          >
            <span className="bg-background/60 relative inline-block size-6 shrink-0 overflow-hidden rounded-full">
              {meal?.imageUrl ? (
                <Image
                  src={meal.imageUrl}
                  alt=""
                  fill
                  sizes="24px"
                  className="object-cover"
                />
              ) : null}
            </span>
            <span className="truncate font-medium">
              {meal?.name ?? id}
            </span>
            {!isFallback ? (
              <button
                type="button"
                onClick={() => onChange(optionIds.filter((x) => x !== id))}
                aria-label={`Remove ${meal?.name ?? id}`}
                className="text-muted-foreground hover:text-foreground ms-0.5 rounded-full p-0.5 transition-colors"
              >
                <X className="size-3" />
              </button>
            ) : null}
          </span>
        )
      })}
      <AddButton
        open={pickerOpen}
        setOpen={setPickerOpen}
        menu={menu}
        addedIds={addedIds}
        onAdd={(id) => onChange([...optionIds, id])}
      />
    </div>
  )
}

function AddButton({
  open,
  setOpen,
  menu,
  addedIds,
  onAdd,
}: {
  open: boolean
  setOpen: (v: boolean) => void
  menu: MealItem[]
  addedIds: Set<string>
  onAdd: (id: string) => void
}) {
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground inline-flex items-center gap-1 rounded-full border border-dashed px-2 py-0.5 text-xs transition-colors"
          aria-label="Add meal"
        >
          <Plus className="size-3" />
          Add
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="start">
        <Command>
          <CommandInput placeholder="Search meals…" />
          <CommandList>
            <CommandEmpty>No meal found.</CommandEmpty>
            <CommandGroup>
              {menu.map((meal) => {
                const added = addedIds.has(meal.id)
                return (
                  <CommandItem
                    key={meal.id}
                    value={meal.name}
                    disabled={added}
                    onSelect={() => {
                      if (added) return
                      onAdd(meal.id)
                    }}
                  >
                    <span className="flex flex-1 items-center gap-2 truncate">
                      <span className="bg-muted relative inline-block size-6 shrink-0 overflow-hidden rounded-md">
                        {meal.imageUrl ? (
                          <Image
                            src={meal.imageUrl}
                            alt=""
                            fill
                            sizes="24px"
                            className="object-cover"
                          />
                        ) : null}
                      </span>
                      <span className="truncate">{meal.name}</span>
                      <span className="text-muted-foreground text-[10px] tabular-nums">
                        {meal.kcal} kcal
                      </span>
                    </span>
                    {added ? (
                      <Check className="text-muted-foreground size-3.5" />
                    ) : null}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

function formatIsoShort(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  })
}

function formatIsoLong(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
  })
}

function weekdayLabel(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
  })
}
