"use client"

import * as React from "react"
import { Calculator, RotateCcw } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

import {
  ACTIVITY_LABELS,
  type Activity,
  type CustomerMacroPlan,
  DEFAULT_PROFILE,
  GOAL_LABELS,
  type Gender,
  type Goal,
  type MacroProfile,
  type Macros,
  defaultMacros,
} from "@/lib/macros"

const ACTIVITY_OPTIONS: Activity[] = [
  "sedentary",
  "light",
  "moderate",
  "active",
  "very_active",
]

const GOAL_OPTIONS: Goal[] = ["cut", "maintain", "bulk"]

export function MacroCalculator({
  value,
  onChange,
}: {
  value: CustomerMacroPlan | null
  onChange: (next: CustomerMacroPlan) => void
}) {
  const profile = value?.profile ?? DEFAULT_PROFILE
  const targets = value?.targets ?? defaultMacros(profile)
  const computed = React.useMemo(() => defaultMacros(profile), [profile])
  const isCustom =
    targets.kcal !== computed.kcal ||
    targets.protein !== computed.protein ||
    targets.carbs !== computed.carbs ||
    targets.fat !== computed.fat

  const updateProfile = (patch: Partial<MacroProfile>) => {
    const nextProfile = { ...profile, ...patch }
    onChange({ profile: nextProfile, targets: defaultMacros(nextProfile) })
  }

  const updateTarget = (key: keyof Macros, raw: string) => {
    const n = Number.parseInt(raw, 10)
    if (Number.isNaN(n) || n < 0) return
    onChange({ profile, targets: { ...targets, [key]: n } })
  }

  const reset = () => onChange({ profile, targets: computed })

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Choice
          label="Sex"
          value={profile.gender}
          options={[
            { id: "male", label: "Male" },
            { id: "female", label: "Female" },
          ]}
          onChange={(v) => updateProfile({ gender: v as Gender })}
        />
        <NumberField
          label="Age"
          value={profile.age}
          min={14}
          max={100}
          suffix="yrs"
          onChange={(n) => updateProfile({ age: n })}
        />
        <NumberField
          label="Weight"
          value={profile.weightKg}
          min={30}
          max={250}
          step={1}
          suffix="kg"
          onChange={(n) => updateProfile({ weightKg: n })}
        />
        <NumberField
          label="Height"
          value={profile.heightCm}
          min={120}
          max={220}
          suffix="cm"
          onChange={(n) => updateProfile({ heightCm: n })}
        />
      </div>

      <Select
        label="Activity level"
        value={profile.activity}
        options={ACTIVITY_OPTIONS.map((a) => ({
          id: a,
          label: ACTIVITY_LABELS[a],
        }))}
        onChange={(v) => updateProfile({ activity: v as Activity })}
      />

      <Choice
        label="Goal"
        value={profile.goal}
        options={GOAL_OPTIONS.map((g) => ({ id: g, label: GOAL_LABELS[g] }))}
        onChange={(v) => updateProfile({ goal: v as Goal })}
      />

      <div className="border-border/60 flex flex-col gap-3 rounded-xl border p-4">
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calculator className="text-muted-foreground size-3.5" />
            <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
              Daily targets
            </p>
          </div>
          {isCustom ? (
            <button
              type="button"
              onClick={reset}
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-[10px] underline-offset-2 hover:underline"
            >
              <RotateCcw className="size-2.5" />
              Reset to calculated
            </button>
          ) : null}
        </div>
        <div className="grid grid-cols-4 gap-2">
          <TargetField
            label="Calories"
            unit="kcal"
            value={targets.kcal}
            onChange={(v) => updateTarget("kcal", v)}
          />
          <TargetField
            label="Protein"
            unit="g"
            value={targets.protein}
            onChange={(v) => updateTarget("protein", v)}
          />
          <TargetField
            label="Carbs"
            unit="g"
            value={targets.carbs}
            onChange={(v) => updateTarget("carbs", v)}
          />
          <TargetField
            label="Fat"
            unit="g"
            value={targets.fat}
            onChange={(v) => updateTarget("fat", v)}
          />
        </div>
        <p className="text-muted-foreground text-[11px]">
          {isCustom
            ? "You've overridden the calculator — meals will be picked to hit these."
            : "Calculated from Mifflin–St Jeor and adjusted for your goal."}
        </p>
      </div>
    </div>
  )
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-muted-foreground text-[11px] font-medium tracking-wide">
      {children}
    </span>
  )
}

function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
}: {
  label: string
  value: number
  onChange: (n: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      <div className="border-border focus-within:border-foreground/40 focus-within:ring-foreground/20 bg-background flex items-center rounded-lg border transition-colors focus-within:ring-2">
        <input
          type="number"
          inputMode="numeric"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const n = Number.parseInt(e.target.value, 10)
            if (!Number.isNaN(n)) onChange(n)
          }}
          className="w-full bg-transparent px-3 py-2 text-sm tabular-nums focus-visible:outline-none"
        />
        {suffix ? (
          <span className="text-muted-foreground pr-3 text-xs">{suffix}</span>
        ) : null}
      </div>
    </label>
  )
}

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: { id: string; label: string }[]
  onChange: (id: string) => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      <div className="bg-muted/40 border-border inline-flex rounded-lg border p-0.5">
        {options.map((opt) => {
          const active = opt.id === value
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              aria-pressed={active}
              className={cn(
                "flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: { id: string; label: string }[]
  onChange: (id: string) => void
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-background border-border focus-visible:border-foreground/40 focus-visible:ring-foreground/20 w-full rounded-lg border px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2"
      >
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function TargetField({
  label,
  unit,
  value,
  onChange,
}: {
  label: string
  unit: string
  value: number
  onChange: (v: string) => void
}) {
  return (
    <label className="flex flex-col gap-0.5">
      <span className="text-muted-foreground text-[9px] tracking-wider uppercase">
        {label}
      </span>
      <div className="border-border/60 focus-within:border-foreground/30 focus-within:ring-foreground/15 bg-background flex items-baseline rounded-md border px-2 py-1 transition-colors focus-within:ring-2">
        <input
          type="number"
          inputMode="numeric"
          value={value}
          min={0}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent text-base font-medium tabular-nums focus-visible:outline-none"
        />
        <span className="text-muted-foreground ml-0.5 text-[10px]">{unit}</span>
      </div>
    </label>
  )
}

export function emptyMacroPlan(): CustomerMacroPlan {
  return { profile: DEFAULT_PROFILE, targets: defaultMacros(DEFAULT_PROFILE) }
}
