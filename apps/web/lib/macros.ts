export type Activity =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active"

export type Goal = "cut" | "maintain" | "bulk"

export type Gender = "male" | "female"

export type MacroProfile = {
  gender: Gender
  age: number
  weightKg: number
  heightCm: number
  activity: Activity
  goal: Goal
}

export type Macros = {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

/**
 * What gets persisted on Customer / CheckoutForm when a customer enables the
 * custom macro plan: the source inputs (so the form can repopulate) plus the
 * actual target numbers (potentially edited away from the computed default).
 */
export type CustomerMacroPlan = {
  profile: MacroProfile
  targets: Macros
}

const ACTIVITY_MULTIPLIER: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

export const ACTIVITY_LABELS: Record<Activity, string> = {
  sedentary: "Sedentary (little or no exercise)",
  light: "Light (1–3 days/week)",
  moderate: "Moderate (3–5 days/week)",
  active: "Active (6–7 days/week)",
  very_active: "Very active (2x/day or hard labor)",
}

export const GOAL_LABELS: Record<Goal, string> = {
  cut: "Cut",
  maintain: "Maintain",
  bulk: "Bulk",
}

export function mifflinStJeor(p: MacroProfile): number {
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age
  return p.gender === "male" ? base + 5 : base - 161
}

export function tdee(p: MacroProfile): number {
  return mifflinStJeor(p) * ACTIVITY_MULTIPLIER[p.activity]
}

export function defaultMacros(p: MacroProfile): Macros {
  const t = tdee(p)
  const calories =
    p.goal === "cut" ? t - 500 : p.goal === "bulk" ? t + 300 : t

  const proteinPerKg = p.goal === "cut" ? 2.2 : 2.0
  const fatPerKg = p.goal === "cut" ? 0.8 : 0.9

  const protein = p.weightKg * proteinPerKg
  const fat = p.weightKg * fatPerKg
  const carbsCalories = calories - protein * 4 - fat * 9
  const carbs = Math.max(0, carbsCalories / 4)

  return {
    kcal: Math.round(calories),
    protein: Math.round(protein),
    carbs: Math.round(carbs),
    fat: Math.round(fat),
  }
}

/**
 * Sensible default for an untargeted shopper — 75kg moderately active adult
 * on maintenance. Used by the order flow until the customer has set their
 * own profile (C3).
 */
export const DEFAULT_PROFILE: MacroProfile = {
  gender: "male",
  age: 30,
  weightKg: 75,
  heightCm: 175,
  activity: "moderate",
  goal: "maintain",
}

export const DEFAULT_TARGET: Macros = defaultMacros(DEFAULT_PROFILE)

/**
 * Squared-error distance between actual and target macros, weighted per
 * spec §2.11: kcal 50%, protein 30%, carbs + fat 20% combined. Equal
 * weighting was making the picker reject portion-boost candidates whose
 * one overshoot dominated three good matches — biasing toward kcal +
 * protein matches how real diet plans judge "close enough."
 */
export function macroDistance(target: Macros, actual: Macros): number {
  const dKcal = (actual.kcal - target.kcal) / Math.max(1, target.kcal)
  const dProtein =
    (actual.protein - target.protein) / Math.max(1, target.protein)
  const dCarbs = (actual.carbs - target.carbs) / Math.max(1, target.carbs)
  const dFat = (actual.fat - target.fat) / Math.max(1, target.fat)
  return (
    0.5 * dKcal * dKcal +
    0.3 * dProtein * dProtein +
    0.1 * dCarbs * dCarbs +
    0.1 * dFat * dFat
  )
}

/**
 * Returns the ratio of actual to target as a percentage. Caps the displayed
 * bar at 150% so an extreme over-shoot does not break the layout.
 */
export function macroProgress(actual: number, target: number): number {
  if (target <= 0) return 0
  return Math.min(150, Math.round((actual / target) * 100))
}

/**
 * Classifies how far actual is from target. Used to colour the progress
 * bar in MacroFooter.
 *   - "under"  : below 90% of target
 *   - "on"     : within ±10% of target
 *   - "over"   : above 110% of target
 */
export type MacroStatus = "under" | "on" | "over"

export function macroStatus(actual: number, target: number): MacroStatus {
  if (target <= 0) return "on"
  const ratio = actual / target
  if (ratio < 0.9) return "under"
  if (ratio > 1.1) return "over"
  return "on"
}
