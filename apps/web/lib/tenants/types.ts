export type DeliveryDay = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun"

export type MealSlot =
  | "breakfast"
  | "lunch"
  | "extra"
  | "dinner"
  | "snack"

export type Allergen =
  | "gluten"
  | "dairy"
  | "nuts"
  | "eggs"
  | "soy"
  | "shellfish"
  | "fish"
  | "sesame"

export type Currency = "USD" | "AED" | "EUR" | "GBP"

export type TenantPolicy = {
  pauseCapDays: number
  cancellationFeePercent: number
  swapLockHours: number
}

export type IngredientUnit = "g" | "kg" | "ml" | "l" | "piece"

export type IngredientCategory =
  | "protein"
  | "carb"
  | "fat"
  | "veg"
  | "fruit"
  | "dairy"
  | "other"

export type Supplier = {
  id: string
  name: string
  contact?: string
}

export type Ingredient = {
  id: string
  name: string
  unit: IngredientUnit
  /** Price in the tenant's currency, per one `unit`. */
  pricePerUnit: number
  supplierId: string
  category?: IngredientCategory
  /**
   * On-hand stock, in the same base unit as `MealIngredientLine.grams`:
   *   - g / kg → grams
   *   - ml / l → millilitres
   *   - piece  → count
   * Optional; ingredients without stock data are excluded from restock alerts.
   */
  stockQty?: number
  /** Low-stock threshold in the same base unit as `stockQty`. */
  reorderAt?: number
  /** Target stock to restock TO when a reorder fires. */
  parLevel?: number
}

export type Tenant = {
  id: string
  currency: Currency
  locale: string
  /**
   * Opaque per-tenant token. When set, all `/[tenant]/...` routes require
   * `?demo=<demoKey>` once (then cached in localStorage). Omit for tenants
   * that should stay ungated (e.g. the placeholder template).
   */
  demoKey?: string
  /**
   * Subscription policy knobs. Partial overrides allowed; unspecified
   * fields fall back to `DEFAULT_POLICY` in `lib/tenants/policy.ts`.
   */
  policy?: Partial<TenantPolicy>
  /**
   * Default identifier shown on kitchen labels for customers who haven't
   * opted otherwise. Customers can override via `Customer.showLabelAs`.
   * Falls back to `"name"`.
   */
  defaultLabelDisplay?: "name" | "id"
  brand: {
    name: string
    tagline: string
    logoUrl: string
    accentColor: string
    accentForeground: string
    secondaryColor?: string
    tertiaryColor?: string
    heroImageUrl: string
  }
  contact?: {
    phone?: string
    instagram?: string
    address?: string
  }
  delivery: {
    /**
     * Fixed delivery days for weekly restaurants. Omit when the tenant
     * delivers daily (e.g. monthly diet plans).
     */
    days?: DeliveryDay[]
    pickupEnabled: boolean
    pickupAddress?: string
    zones?: { id: string; name: string; fee: number }[]
    notes?: string
  }
  packages: Package[]
  menu: MealItem[]
  suppliers: Supplier[]
  ingredients: Ingredient[]
  /**
   * Master kitchen schedule — one entry per (date, slot). Every package
   * (regardless of duration or meals-per-day) draws meals from this single
   * source. Dates are ISO `"YYYY-MM-DD"` strings; the resolver falls back
   * to the most recent prior date for the same slot when an entry is
   * missing, so the kitchen can run a rolling window without leaving gaps.
   */
  schedule: ScheduleEntry[]
  reviews?: {
    source?: string
    rating: number
    count: number
    items: Review[]
  }
  mock: {
    customers: Customer[]
    orders: Order[]
    notifications: NotificationPreview[]
    revenueHistory: { date: string; amount: number }[]
  }
}

export type Package = {
  id: string
  name: string
  durationDays: number
  mealsPerDay: number
  includesSnack: boolean
  mealSlots: MealSlot[]
  totalMeals: number
  priceOneTime: number
  priceSubscription: number
  badge?: string
  /**
   * When true, the order flow inserts a dedicated "Macros" step after
   * package selection so the customer can capture (or override) their
   * targets, and meal picking biases toward those targets.
   */
  customMacro?: boolean
}

/**
 * A single cell in the master kitchen schedule. `optionIds` may contain
 * 1..N meal IDs — the resolver picks one per customer (allergen-filtered,
 * macro-scored when applicable, deterministic via hash). `date` is an ISO
 * `"YYYY-MM-DD"` string in the tenant's local sense (no TZ math at demo
 * fidelity).
 */
export type ScheduleEntry = {
  date: string
  slot: MealSlot
  optionIds: string[]
}

export type MealIngredientLine = {
  ingredientId: string
  grams: number
}

export type MealItem = {
  id: string
  name: string
  imageUrl: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  /**
   * Structured ingredients keyed by `tenant.ingredients[].id`. Quantity is
   * expressed in grams (or pieces, when the source ingredient's `unit` is
   * `"piece"` — `grams` then means count).
   */
  ingredients: MealIngredientLine[]
  /** Free-text additions that don't warrant a catalogued ingredient
   *  (e.g. "salt to taste", "fresh herbs"). Not priced. */
  ingredientNotes?: string
  allergens: Allergen[]
  swapAlternativeIds: string[]
  tags?: string[]
}

export type Customer = {
  id: string
  name: string
  email: string
  joinedAt: string
  status: "active" | "paused" | "cancelled"
  currentPackageId: string
  subscriptionType: "one-time" | "recurring"
  allergens: Allergen[]
  address: string
  /**
   * Cumulative paused days on this subscription. Capped at
   * `tenant.policy.pauseCapDays` (default 90).
   */
  pausedDaysUsed: number
  /**
   * Per-meal notes (max 200 chars) keyed by `${day}-${slot}` so the kitchen
   * can prep and label correctly. Optional; seeded for demo customers.
   */
  mealNotes?: Record<string, string>
  /**
   * Per-customer override for kitchen label identifier. When set, wins over
   * `Tenant.defaultLabelDisplay` and the kitchen's per-run toggle.
   */
  showLabelAs?: "name" | "id"
  /**
   * Optional custom macro plan — see `lib/macros.ts`. When set, downstream
   * surfaces (MacroFooter target line, C4 auto-pick) use these targets
   * instead of the platform default.
   */
  macroProfile?: import("@/lib/macros").CustomerMacroPlan
}

export type Order = {
  id: string
  customerId: string
  packageId: string
  type: "one-time" | "recurring"
  createdAt: string
  total: number
  status: "upcoming" | "delivered" | "cancelled"
  deliveryDate: string
}

export type Review = {
  name: string
  rating: number
  body: string
  timeAgo: string
}

export type NotificationPreview = {
  channel: "sms" | "email"
  to: string
  subject?: string
  body: string
  sentAt: string
}
