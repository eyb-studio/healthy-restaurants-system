import { macroDistance, type CustomerMacroPlan, type Macros } from "@/lib/macros"
import type {
  Ingredient,
  MealIngredientLine,
  MealItem,
} from "@/lib/tenants/types"

export type PortionTier = "cut" | "standard" | "bulk"
export type ProteinBoost = "none" | "small" | "large"
export type CarbBoost = "none" | "small" | "large"

/**
 * Three pre-defined portion sizes per recipe, plus two independent
 * side-boost lanes (extra protein + extra carbs). Constants are
 * kitchen-realistic for diet-meal prep:
 *
 *   - cut       0.75× the recipe (proteins + carbs scale down together)
 *   - standard  1.00× (the recipe as designed)
 *   - bulk      1.30× (proteins + carbs scale up together)
 *
 * Boosts are separately-packed top-ups. Each lane has size none / +60g / +120g
 * where the gram count refers to the *macro* added (60g protein, 60g carbs),
 * not the gram weight of the side item.
 *
 *   - Protein boost  → packed as a side of the meal's primary protein
 *                     (chicken/beef/salmon etc). +X g protein, ~X×4 kcal.
 *   - Carb boost     → packed as a side of the meal's primary carb (rice,
 *                     sweet potato, oats). +X g carbs, ~X×4 kcal.
 *
 * Carb boost is needed to reach high-carb targets (bulk / endurance plans)
 * that no amount of recipe scaling alone can hit — meals only have so much
 * room for rice before the bowl overflows.
 *
 * The picker scores all (tier × protein-boost × carb-boost) combinations
 * (filtering out the unreasonable ones like cut+boosts) and picks the
 * lowest macro distance.
 */
export const CUT_MULTIPLIER = 0.75
export const BULK_MULTIPLIER = 1.3
export const BOOST_SMALL_G = 60
export const BOOST_LARGE_G = 120

export type PortionAssignment = {
  tier: PortionTier
  proteinBoost: ProteinBoost
  carbBoost: CarbBoost
}

export type ScaledPortion = {
  assignment: PortionAssignment
  macros: Macros
  /** Original ingredients with `grams` adjusted by tier. Each active boost
   * appends an extra line for the protein / carb side so cost calc and
   * kitchen prep can see the top-up as a real ingredient. */
  ingredients: MealIngredientLine[]
  proteinBoostIngredientId?: string
  proteinBoostGrams: number
  carbBoostIngredientId?: string
  carbBoostGrams: number
}

const TIER_MULTIPLIER: Record<PortionTier, number> = {
  cut: CUT_MULTIPLIER,
  standard: 1,
  bulk: BULK_MULTIPLIER,
}

const BOOST_G: Record<ProteinBoost | CarbBoost, number> = {
  none: 0,
  small: BOOST_SMALL_G,
  large: BOOST_LARGE_G,
}

const TIER_LABELS: Record<PortionTier, string> = {
  cut: "Cut portion",
  standard: "Standard portion",
  bulk: "Bulk portion",
}

export function tierLabel(tier: PortionTier): string {
  return TIER_LABELS[tier]
}

/** Compact label for badges: "Bulk · +120g P · +60g C" */
export function portionLabel(assignment: PortionAssignment): string {
  const parts: string[] = [TIER_LABELS[assignment.tier]]
  if (assignment.proteinBoost !== "none") {
    parts.push(`+${BOOST_G[assignment.proteinBoost]}g P`)
  }
  if (assignment.carbBoost !== "none") {
    parts.push(`+${BOOST_G[assignment.carbBoost]}g C`)
  }
  return parts.join(" · ")
}

/**
 * Ingredient line to anchor each boost on. Picks the largest-grams line
 * within the requested category; falls back to the first line of that
 * category, then to any matching ingredient in the tenant catalog.
 */
function findPrimaryByCategory(
  meal: MealItem,
  catalog: Ingredient[],
  category: "protein" | "carb"
): string | undefined {
  let best: { id: string; grams: number } | undefined
  for (const line of meal.ingredients) {
    const cat = catalog.find((i) => i.id === line.ingredientId)?.category
    if (cat === category && (!best || line.grams > best.grams)) {
      best = { id: line.ingredientId, grams: line.grams }
    }
  }
  if (best) return best.id
  // Meal has no ingredient in this category — fall back to any catalog
  // ingredient in that category (e.g. demo rice for the carb side).
  const tenantFallback = catalog.find((i) => i.category === category)
  return tenantFallback?.id
}

/**
 * Apply a tier + boosts to a recipe. Returns scaled macros, adjusted
 * ingredient lines, and boost metadata. The recipe `MealItem` is never
 * mutated.
 */
export function applyPortion(
  meal: MealItem,
  catalog: Ingredient[],
  assignment: PortionAssignment
): ScaledPortion {
  const tierMult = TIER_MULTIPLIER[assignment.tier]
  const proteinBoostGrams = BOOST_G[assignment.proteinBoost]
  const carbBoostGrams = BOOST_G[assignment.carbBoost]
  const proteinAnchor =
    proteinBoostGrams > 0
      ? findPrimaryByCategory(meal, catalog, "protein")
      : undefined
  const carbAnchor =
    carbBoostGrams > 0
      ? findPrimaryByCategory(meal, catalog, "carb")
      : undefined

  // Scale every catalogued ingredient by the tier multiplier. Recipes don't
  // model per-macro independently here — bulk-cook + portion-out at the
  // station is the kitchen reality, so the whole bowl scales together.
  const scaledIngredients: MealIngredientLine[] = meal.ingredients.map((l) => ({
    ingredientId: l.ingredientId,
    grams: Math.round(l.grams * tierMult),
  }))

  // Append boost lines as separate sides — kitchen packs them separately,
  // cost calc still works because they map to catalog ingredients.
  if (proteinBoostGrams > 0 && proteinAnchor) {
    scaledIngredients.push({
      ingredientId: proteinAnchor,
      grams: proteinBoostGrams,
    })
  }
  if (carbBoostGrams > 0 && carbAnchor) {
    scaledIngredients.push({
      ingredientId: carbAnchor,
      grams: carbBoostGrams,
    })
  }

  // Macros: tier-scale the recipe macros, add boosts as their named macro
  // (pure protein @ 4 kcal/g, pure carbs @ 4 kcal/g). Approximation good
  // enough for demo signalling.
  const scaledProtein = meal.protein * tierMult + proteinBoostGrams
  const scaledCarbs = meal.carbs * tierMult + carbBoostGrams
  const scaledFat = meal.fat * tierMult
  const scaledKcal = Math.round(
    meal.kcal * tierMult + (proteinBoostGrams + carbBoostGrams) * 4
  )

  return {
    assignment,
    macros: {
      kcal: scaledKcal,
      protein: Math.round(scaledProtein),
      carbs: Math.round(scaledCarbs),
      fat: Math.round(scaledFat),
    },
    ingredients: scaledIngredients,
    proteinBoostIngredientId:
      proteinBoostGrams > 0 ? proteinAnchor : undefined,
    proteinBoostGrams,
    carbBoostIngredientId: carbBoostGrams > 0 ? carbAnchor : undefined,
    carbBoostGrams,
  }
}

const TIERS: PortionTier[] = ["cut", "standard", "bulk"]
const BOOSTS: (ProteinBoost | CarbBoost)[] = ["none", "small", "large"]

/**
 * Build the candidate list the picker scores. Filtered for kitchen sanity:
 *
 *   - Cut never carries a boost (cutting customers want to undershoot)
 *   - Standard / Bulk allow any (protein × carb) boost combo
 *
 * That's 1 + 9 + 9 = 19 candidates per slot — small enough to score
 * exhaustively and large enough to cover the realistic envelope.
 */
function buildCandidates(): PortionAssignment[] {
  const out: PortionAssignment[] = []
  for (const tier of TIERS) {
    if (tier === "cut") {
      out.push({ tier, proteinBoost: "none", carbBoost: "none" })
      continue
    }
    for (const proteinBoost of BOOSTS) {
      for (const carbBoost of BOOSTS) {
        out.push({
          tier,
          proteinBoost: proteinBoost as ProteinBoost,
          carbBoost: carbBoost as CarbBoost,
        })
      }
    }
  }
  return out
}

const CANDIDATES = buildCandidates()

/**
 * Find the best (tier, protein-boost, carb-boost) for an explicit per-slot
 * target. Returns the lowest macroDistance candidate; never returns null
 * (the candidate set always contains at least one option).
 *
 * The caller is responsible for deriving the target. For greedy day-level
 * optimisation (recommended), pass remaining-target/remaining-slots so a
 * single overshoot in slot 1 gets compensated for in slots 2+.
 */
export function chooseAssignmentForTarget(
  meal: MealItem,
  catalog: Ingredient[],
  target: Macros
): { assignment: PortionAssignment; macros: Macros } {
  // Clamp targets so the normalised distance stays well-behaved when
  // a running total has already exhausted a macro (target → 0 or negative).
  // The floors are conservative-but-realistic minimums per slot.
  const safe: Macros = {
    kcal: Math.max(target.kcal, 100),
    protein: Math.max(target.protein, 5),
    carbs: Math.max(target.carbs, 5),
    fat: Math.max(target.fat, 2),
  }

  let best:
    | { assignment: PortionAssignment; macros: Macros; score: number }
    | null = null
  for (const candidate of CANDIDATES) {
    const scaled = applyPortion(meal, catalog, candidate)
    const score = macroDistance(safe, scaled.macros)
    if (!best || score < best.score) {
      best = {
        assignment: scaled.assignment,
        macros: scaled.macros,
        score,
      }
    }
  }
  return best!
}

/**
 * Backwards-compatible wrapper: chooses the best assignment using a fixed
 * per-slot target derived from the customer's daily target. Prefer
 * `chooseAssignmentForTarget` + greedy running-totals in resolveMeals so
 * the picker can compensate for earlier slot under/over-shoots.
 */
export function chooseAssignment(
  meal: MealItem,
  catalog: Ingredient[],
  customerPlan: CustomerMacroPlan | undefined,
  slotsPerDay: number
): { assignment: PortionAssignment; macros: Macros } | null {
  if (!customerPlan || slotsPerDay <= 0) {
    const scaled = applyPortion(meal, catalog, {
      tier: "standard",
      proteinBoost: "none",
      carbBoost: "none",
    })
    return { assignment: scaled.assignment, macros: scaled.macros }
  }
  return chooseAssignmentForTarget(meal, catalog, {
    kcal: customerPlan.targets.kcal / slotsPerDay,
    protein: customerPlan.targets.protein / slotsPerDay,
    carbs: customerPlan.targets.carbs / slotsPerDay,
    fat: customerPlan.targets.fat / slotsPerDay,
  })
}
