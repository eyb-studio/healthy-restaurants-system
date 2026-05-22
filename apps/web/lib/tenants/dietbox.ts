import type {
  Customer,
  Ingredient,
  MealItem,
  MealSlot,
  NotificationPreview,
  Order,
  Package,
  ScheduleEntry,
  Supplier,
  Tenant,
} from "./types"

const menu: MealItem[] = [
  {
    id: "tuna-rice",
    name: "Lemon Tuna Rice",
    imageUrl: "/diet-box/1.webp",
    kcal: 380,
    protein: 28,
    carbs: 42,
    fat: 8,
    ingredients: [
      { ingredientId: "basmati-rice", grams: 80 },
      { ingredientId: "tuna-canned", grams: 120 },
      { ingredientId: "lemon", grams: 1 },
    ],
    ingredientNotes: "Coriander, shallot",
    allergens: ["fish"],
    swapAlternativeIds: ["grilled-chicken-veggies", "shrimp-penne"],
    tags: ["high-protein"],
  },
  {
    id: "grilled-chicken-veggies",
    name: "Grilled Chicken & Veggies",
    imageUrl: "/diet-box/2.webp",
    kcal: 420,
    protein: 45,
    carbs: 12,
    fat: 18,
    ingredients: [
      { ingredientId: "chicken-breast", grams: 180 },
      { ingredientId: "bell-pepper", grams: 80 },
      { ingredientId: "olive-oil", grams: 10 },
    ],
    ingredientNotes: "Broccoli florets, fresh herbs",
    allergens: [],
    swapAlternativeIds: ["buffalo-chicken", "chicken-caesar"],
    tags: ["high-protein", "low-carb"],
  },
  {
    id: "chicken-caesar",
    name: "Chicken Caesar Bowl",
    imageUrl: "/diet-box/3.webp",
    kcal: 410,
    protein: 38,
    carbs: 14,
    fat: 22,
    ingredients: [
      { ingredientId: "chicken-breast", grams: 150 },
      { ingredientId: "feta", grams: 20 },
      { ingredientId: "olive-oil", grams: 10 },
    ],
    ingredientNotes: "Romaine lettuce, caesar dressing, croutons",
    allergens: ["gluten", "dairy", "eggs"],
    swapAlternativeIds: ["grilled-chicken-veggies", "spinach-feta"],
  },
  {
    id: "kale-pomegranate",
    name: "Kale & Pomegranate Salad",
    imageUrl: "/diet-box/4.webp",
    kcal: 280,
    protein: 8,
    carbs: 28,
    fat: 14,
    ingredients: [
      { ingredientId: "almonds", grams: 20 },
      { ingredientId: "lemon", grams: 1 },
      { ingredientId: "olive-oil", grams: 15 },
    ],
    ingredientNotes: "Kale, pomegranate, toasted mixed seeds",
    allergens: [],
    swapAlternativeIds: ["spinach-feta", "chicken-caesar"],
    tags: ["vegan"],
  },
  {
    id: "buffalo-chicken",
    name: "Buffalo Chicken Bites",
    imageUrl: "/diet-box/5.webp",
    kcal: 360,
    protein: 38,
    carbs: 12,
    fat: 18,
    ingredients: [
      { ingredientId: "chicken-breast", grams: 180 },
      { ingredientId: "greek-yogurt", grams: 40 },
    ],
    ingredientNotes: "Buffalo sauce, iceberg lettuce",
    allergens: ["dairy"],
    swapAlternativeIds: ["grilled-chicken-veggies", "chicken-caesar"],
    tags: ["high-protein"],
  },
  {
    id: "spinach-feta",
    name: "Spinach, Feta & Walnut Bowl",
    imageUrl: "/diet-box/6.webp",
    kcal: 340,
    protein: 14,
    carbs: 14,
    fat: 26,
    ingredients: [
      { ingredientId: "spinach", grams: 100 },
      { ingredientId: "feta", grams: 50 },
      { ingredientId: "almonds", grams: 25 },
      { ingredientId: "bell-pepper", grams: 50 },
    ],
    ingredientNotes: "Honey vinaigrette",
    allergens: ["dairy", "nuts"],
    swapAlternativeIds: ["kale-pomegranate", "chicken-caesar"],
    tags: ["vegetarian"],
  },
  {
    id: "shrimp-penne",
    name: "Shrimp Penne Marinara",
    imageUrl: "/diet-box/7.webp",
    kcal: 460,
    protein: 32,
    carbs: 52,
    fat: 12,
    ingredients: [
      { ingredientId: "whole-wheat-pasta", grams: 100 },
      { ingredientId: "shrimp", grams: 120 },
      { ingredientId: "tomato", grams: 80 },
    ],
    ingredientNotes: "Garlic, parmesan, fresh basil",
    allergens: ["gluten", "shellfish", "dairy"],
    swapAlternativeIds: ["grilled-chicken-veggies", "tuna-rice"],
  },
  {
    id: "salmon-asparagus",
    name: "Salmon & Asparagus",
    imageUrl: "/diet-box/8.webp",
    kcal: 440,
    protein: 36,
    carbs: 14,
    fat: 24,
    ingredients: [
      { ingredientId: "salmon-fillet", grams: 150 },
      { ingredientId: "lemon", grams: 1 },
      { ingredientId: "olive-oil", grams: 10 },
    ],
    ingredientNotes: "Asparagus, cracked black pepper",
    allergens: ["fish"],
    swapAlternativeIds: ["grilled-chicken-veggies", "tuna-rice"],
    tags: ["high-protein", "low-carb"],
  },
  {
    id: "quinoa-power",
    name: "Quinoa Power Bowl",
    imageUrl: "/diet-box/9.webp",
    kcal: 390,
    protein: 18,
    carbs: 48,
    fat: 12,
    ingredients: [
      { ingredientId: "quinoa", grams: 80 },
      { ingredientId: "cucumber", grams: 60 },
      { ingredientId: "bell-pepper", grams: 40 },
    ],
    ingredientNotes: "Chickpeas, tahini, roasted pepper",
    allergens: ["sesame"],
    swapAlternativeIds: ["kale-pomegranate", "spinach-feta"],
    tags: ["vegan", "high-fiber"],
  },
  {
    id: "lean-beef-stir-fry",
    name: "Lean Beef Stir Fry",
    imageUrl: "/diet-box/10.webp",
    kcal: 470,
    protein: 42,
    carbs: 28,
    fat: 18,
    ingredients: [
      { ingredientId: "beef-sirloin", grams: 150 },
      { ingredientId: "bell-pepper", grams: 60 },
    ],
    ingredientNotes: "Broccoli, ginger, soy sauce",
    allergens: ["soy", "gluten"],
    swapAlternativeIds: ["grilled-chicken-veggies", "buffalo-chicken"],
    tags: ["high-protein"],
  },
]

const breakfastIds = ["spinach-feta", "kale-pomegranate"]
const mainIds = [
  "grilled-chicken-veggies",
  "buffalo-chicken",
  "chicken-caesar",
  "tuna-rice",
  "shrimp-penne",
]
const snackIds = ["kale-pomegranate", "spinach-feta"]

/**
 * Take `count` distinct items from `ids` starting at `offset`, wrapping
 * around. Returns fewer items if the pool is smaller than `count`.
 */
function pickRotatingN(
  ids: string[],
  offset: number,
  count: number
): string[] {
  const n = Math.min(count, ids.length)
  const picks: string[] = []
  for (let i = 0; i < n; i++) {
    picks.push(ids[(offset + i) % ids.length]!)
  }
  return picks
}

// Default options per slot — gives the auto-picker room to vary across
// customers, and the owner room to swap. Falls back to the pool size when
// the pool is smaller than the target.
const OPTIONS_PER_SLOT: Record<MealSlot, number> = {
  breakfast: 2,
  lunch: 3,
  extra: 3,
  dinner: 2,
  snack: 2,
}

/**
 * Build a rolling kitchen schedule. Seeded from a fixed anchor date so
 * demo content is reproducible across reloads. Real owners would edit this
 * via the Schedule page.
 */
function buildSchedule(
  anchorIso: string,
  pastDays: number,
  futureDays: number
): ScheduleEntry[] {
  const anchor = new Date(`${anchorIso}T00:00:00Z`)
  const entries: ScheduleEntry[] = []
  const allSlots: MealSlot[] = [
    "breakfast",
    "lunch",
    "extra",
    "dinner",
    "snack",
  ]
  for (let offset = -pastDays; offset <= futureDays; offset++) {
    const d = new Date(anchor)
    d.setUTCDate(d.getUTCDate() + offset)
    const date = d.toISOString().slice(0, 10)
    for (const slot of allSlots) {
      // "extra" pulls from the mains pool — it's an extra portion of the
      // day's mains, not an extra snack — so we have room for 3 options.
      const pool =
        slot === "breakfast"
          ? breakfastIds
          : slot === "snack"
            ? snackIds
            : mainIds
      entries.push({
        date,
        slot,
        optionIds: pickRotatingN(
          pool,
          offset + allSlots.indexOf(slot),
          OPTIONS_PER_SLOT[slot]
        ),
      })
    }
  }
  return entries
}

// Anchor at today (per /currentDate context in CLAUDE.md). 7 days back so
// past deliveries still resolve cleanly; 30 days forward = the kitchen's
// rolling planning horizon.
const schedule = buildSchedule("2026-05-22", 7, 30)

function makePackage({
  id,
  name,
  durationDays,
  mealsPerDay,
  price,
  badge,
  customMacro,
}: {
  id: string
  name: string
  durationDays: number
  mealsPerDay: number
  price: number
  badge?: string
  customMacro?: boolean
}): Package {
  const slots: MealSlot[] = []
  if (mealsPerDay >= 3) slots.push("breakfast")
  slots.push("lunch")
  if (mealsPerDay >= 2) slots.push("dinner")
  if (mealsPerDay >= 4) slots.push("snack")
  if (!slots.includes("snack")) slots.push("snack")

  const totalMeals = durationDays * (mealsPerDay + 1)

  return {
    id,
    name,
    durationDays,
    mealsPerDay,
    includesSnack: true,
    mealSlots: slots,
    totalMeals,
    priceOneTime: Math.round(price * 1.1),
    priceSubscription: price,
    badge,
    customMacro,
  }
}

const packages: Package[] = [
  makePackage({
    id: "20d-2",
    name: "Starter — 20 day",
    durationDays: 20,
    mealsPerDay: 2,
    price: 900,
  }),
  makePackage({
    id: "20d-3",
    name: "Balance — 20 day",
    durationDays: 20,
    mealsPerDay: 3,
    price: 1200,
    badge: "Most popular",
  }),
  makePackage({
    id: "26d-3",
    name: "Balance — 26 day",
    durationDays: 26,
    mealsPerDay: 3,
    price: 1450,
    badge: "Best value",
  }),
  makePackage({
    id: "26d-4",
    name: "Athlete — 26 day",
    durationDays: 26,
    mealsPerDay: 4,
    price: 1850,
  }),
  makePackage({
    id: "26d-custom",
    name: "Custom macros — 26 day",
    durationDays: 26,
    mealsPerDay: 4,
    price: 2100,
    badge: "Built for you",
    customMacro: true,
  }),
]

const customers: Customer[] = [
  {
    id: "c-101",
    name: "Sara Al Suwaidi",
    email: "sara.s@example.ae",
    joinedAt: "2026-03-02",
    status: "active",
    currentPackageId: "26d-3",
    subscriptionType: "recurring",
    allergens: ["nuts"],
    address: "Al Jerf 2, Ajman",
    pausedDaysUsed: 88,
    mealNotes: {
      "1-lunch": "Dressing on the side, please. Allergic to walnuts too.",
    },
  },
  {
    id: "c-102",
    name: "Omar Habib",
    email: "omar.h@example.ae",
    joinedAt: "2026-02-14",
    status: "active",
    currentPackageId: "26d-4",
    subscriptionType: "recurring",
    allergens: [],
    address: "Al Nahda, Sharjah",
    pausedDaysUsed: 12,
    mealNotes: {
      "2-dinner": "Extra spicy. No onion in the sauce.",
    },
  },
  {
    id: "c-103",
    name: "Hessa Al Marri",
    email: "hessa@example.ae",
    joinedAt: "2026-04-10",
    status: "paused",
    currentPackageId: "20d-3",
    subscriptionType: "recurring",
    allergens: ["dairy"],
    address: "Al Mowaihat, Ajman",
    pausedDaysUsed: 42,
  },
  {
    id: "c-104",
    name: "Mohammed Bani Issa",
    email: "mbi@example.ae",
    joinedAt: "2026-01-21",
    status: "active",
    currentPackageId: "26d-4",
    subscriptionType: "recurring",
    allergens: [],
    address: "Jumeirah, Dubai",
    pausedDaysUsed: 0,
    showLabelAs: "id",
  },
  {
    id: "c-105",
    name: "Maryam Khalifa",
    email: "maryam.k@example.ae",
    joinedAt: "2026-05-04",
    status: "active",
    currentPackageId: "20d-3",
    subscriptionType: "one-time",
    allergens: ["shellfish"],
    address: "Al Rashidiya, Ajman",
    pausedDaysUsed: 0,
  },
  {
    id: "c-106",
    name: "Khalid Al Hashimi",
    email: "khalid@example.ae",
    joinedAt: "2025-12-09",
    status: "cancelled",
    currentPackageId: "20d-2",
    subscriptionType: "recurring",
    allergens: [],
    address: "Al Qasimia, Sharjah",
    pausedDaysUsed: 65,
  },
]

const orders: Order[] = [
  {
    id: "o-2401",
    customerId: "c-101",
    packageId: "26d-3",
    type: "recurring",
    createdAt: "2026-05-20",
    total: 1450,
    status: "upcoming",
    deliveryDate: "2026-05-22",
  },
  {
    id: "o-2402",
    customerId: "c-102",
    packageId: "26d-4",
    type: "recurring",
    createdAt: "2026-05-18",
    total: 1850,
    status: "upcoming",
    deliveryDate: "2026-05-22",
  },
  {
    id: "o-2403",
    customerId: "c-105",
    packageId: "20d-3",
    type: "one-time",
    createdAt: "2026-05-19",
    total: 1320,
    status: "upcoming",
    deliveryDate: "2026-05-23",
  },
  {
    id: "o-2404",
    customerId: "c-104",
    packageId: "26d-4",
    type: "recurring",
    createdAt: "2026-05-17",
    total: 1850,
    status: "delivered",
    deliveryDate: "2026-05-19",
  },
  {
    id: "o-2405",
    customerId: "c-103",
    packageId: "20d-3",
    type: "recurring",
    createdAt: "2026-05-15",
    total: 1200,
    status: "delivered",
    deliveryDate: "2026-05-17",
  },
  {
    id: "o-2406",
    customerId: "c-101",
    packageId: "26d-3",
    type: "recurring",
    createdAt: "2026-04-22",
    total: 1450,
    status: "delivered",
    deliveryDate: "2026-04-24",
  },
  {
    id: "o-2407",
    customerId: "c-106",
    packageId: "20d-2",
    type: "recurring",
    createdAt: "2026-04-30",
    total: 900,
    status: "cancelled",
    deliveryDate: "2026-05-02",
  },
  {
    id: "o-2408",
    customerId: "c-102",
    packageId: "26d-4",
    type: "recurring",
    createdAt: "2026-04-15",
    total: 1850,
    status: "delivered",
    deliveryDate: "2026-04-17",
  },
]

const notifications: NotificationPreview[] = [
  {
    channel: "sms",
    to: "Sara",
    body: "Hey Sara — your DietBox meals ship Friday 🌱 Reply STOP to skip.",
    sentAt: "2026-05-20T08:02:00Z",
  },
  {
    channel: "email",
    to: "omar.h@example.ae",
    subject: "Your Athlete plan starts tomorrow",
    body: "Omar, we've prepped your week. First delivery 7–9pm Friday in Al Nahda.",
    sentAt: "2026-05-19T17:30:00Z",
  },
  {
    channel: "sms",
    to: "Hessa",
    body: "Your plan is paused. Resume any time from your portal.",
    sentAt: "2026-05-18T11:14:00Z",
  },
  {
    channel: "email",
    to: "maryam.k@example.ae",
    subject: "We swapped the shrimp penne for tuna rice",
    body: "Per your shellfish allergy. Macros stayed within 30 kcal of the original.",
    sentAt: "2026-05-17T09:05:00Z",
  },
]

const suppliers: Supplier[] = [
  {
    id: "ajman-central",
    name: "Ajman Central Market",
    contact: "Abdullah · +971 50 555 0142",
  },
  {
    id: "al-rawabi",
    name: "Al Rawabi Dairy",
    contact: "Wholesale desk · +971 4 885 0440",
  },
  {
    id: "spinneys-foodservice",
    name: "Spinneys Foodservice",
    contact: "orders@spinneys-foodservice.ae",
  },
]

// Prices in AED. Wholesale-ish estimates; Khaled to validate next visit.
// `stockQty` / `reorderAt` / `parLevel` are in the ingredient's base unit
// (grams for g/kg, ml for ml/l, count for piece). Several ingredients are
// seeded BELOW their reorder point so the dashboard surfaces them.
const ingredients: Ingredient[] = [
  // proteins — Ajman Central Market
  { id: "chicken-breast", name: "Chicken breast (skinless)", unit: "kg", pricePerUnit: 30, supplierId: "ajman-central", category: "protein", stockQty: 4_200, reorderAt: 8_000, parLevel: 25_000 },
  { id: "chicken-thigh", name: "Chicken thigh", unit: "kg", pricePerUnit: 25, supplierId: "ajman-central", category: "protein", stockQty: 12_000, reorderAt: 5_000, parLevel: 18_000 },
  { id: "beef-mince", name: "Lean beef mince", unit: "kg", pricePerUnit: 45, supplierId: "ajman-central", category: "protein", stockQty: 1_200, reorderAt: 3_000, parLevel: 10_000 },
  { id: "beef-sirloin", name: "Beef sirloin", unit: "kg", pricePerUnit: 75, supplierId: "ajman-central", category: "protein", stockQty: 6_500, reorderAt: 4_000, parLevel: 12_000 },
  { id: "salmon-fillet", name: "Salmon fillet", unit: "kg", pricePerUnit: 80, supplierId: "ajman-central", category: "protein", stockQty: 2_000, reorderAt: 3_000, parLevel: 9_000 },
  { id: "sea-bass", name: "Sea bass fillet", unit: "kg", pricePerUnit: 55, supplierId: "ajman-central", category: "protein", stockQty: 5_000, reorderAt: 2_500, parLevel: 8_000 },
  { id: "shrimp", name: "Shrimp (large, peeled)", unit: "kg", pricePerUnit: 90, supplierId: "ajman-central", category: "protein", stockQty: 3_500, reorderAt: 2_000, parLevel: 7_000 },
  { id: "tuna-canned", name: "Tuna in water (canned)", unit: "g", pricePerUnit: 0.022, supplierId: "spinneys-foodservice", category: "protein", stockQty: 18_000, reorderAt: 10_000, parLevel: 40_000 },

  // dairy & eggs — Al Rawabi
  { id: "egg", name: "Egg (whole)", unit: "piece", pricePerUnit: 0.85, supplierId: "al-rawabi", category: "dairy", stockQty: 90, reorderAt: 150, parLevel: 500 },
  { id: "greek-yogurt", name: "Greek yogurt", unit: "kg", pricePerUnit: 28, supplierId: "al-rawabi", category: "dairy", stockQty: 4_000, reorderAt: 3_000, parLevel: 12_000 },
  { id: "cottage-cheese", name: "Cottage cheese", unit: "kg", pricePerUnit: 35, supplierId: "al-rawabi", category: "dairy", stockQty: 2_200, reorderAt: 2_000, parLevel: 8_000 },
  { id: "feta", name: "Feta cheese", unit: "kg", pricePerUnit: 50, supplierId: "al-rawabi", category: "dairy", stockQty: 800, reorderAt: 1_500, parLevel: 5_000 },
  { id: "whole-milk", name: "Whole milk", unit: "l", pricePerUnit: 5, supplierId: "al-rawabi", category: "dairy", stockQty: 6_000, reorderAt: 4_000, parLevel: 15_000 },

  // carbs — Spinneys Foodservice
  { id: "basmati-rice", name: "Basmati rice", unit: "kg", pricePerUnit: 12, supplierId: "spinneys-foodservice", category: "carb", stockQty: 15_000, reorderAt: 8_000, parLevel: 30_000 },
  { id: "brown-rice", name: "Brown rice", unit: "kg", pricePerUnit: 15, supplierId: "spinneys-foodservice", category: "carb", stockQty: 4_500, reorderAt: 5_000, parLevel: 18_000 },
  { id: "quinoa", name: "Quinoa", unit: "kg", pricePerUnit: 35, supplierId: "spinneys-foodservice", category: "carb", stockQty: 1_800, reorderAt: 2_000, parLevel: 7_000 },
  { id: "rolled-oats", name: "Rolled oats", unit: "kg", pricePerUnit: 15, supplierId: "spinneys-foodservice", category: "carb", stockQty: 6_000, reorderAt: 3_000, parLevel: 12_000 },
  { id: "whole-wheat-pasta", name: "Whole-wheat pasta", unit: "kg", pricePerUnit: 14, supplierId: "spinneys-foodservice", category: "carb", stockQty: 3_500, reorderAt: 3_000, parLevel: 10_000 },
  { id: "sweet-potato", name: "Sweet potato", unit: "kg", pricePerUnit: 8, supplierId: "ajman-central", category: "carb", stockQty: 4_000, reorderAt: 3_000, parLevel: 12_000 },

  // fats / oils
  { id: "olive-oil", name: "Extra-virgin olive oil", unit: "l", pricePerUnit: 35, supplierId: "spinneys-foodservice", category: "fat", stockQty: 8_000, reorderAt: 4_000, parLevel: 15_000 },
  { id: "avocado-oil", name: "Avocado oil", unit: "l", pricePerUnit: 60, supplierId: "spinneys-foodservice", category: "fat", stockQty: 1_200, reorderAt: 2_000, parLevel: 6_000 },
  { id: "almonds", name: "Almonds", unit: "kg", pricePerUnit: 60, supplierId: "spinneys-foodservice", category: "fat", stockQty: 1_400, reorderAt: 1_000, parLevel: 4_000 },

  // veg & fruit — Ajman Central
  { id: "spinach", name: "Spinach (fresh)", unit: "kg", pricePerUnit: 22, supplierId: "ajman-central", category: "veg", stockQty: 1_500, reorderAt: 2_000, parLevel: 6_000 },
  { id: "tomato", name: "Tomato", unit: "kg", pricePerUnit: 10, supplierId: "ajman-central", category: "veg", stockQty: 3_500, reorderAt: 3_000, parLevel: 12_000 },
  { id: "cucumber", name: "Cucumber", unit: "kg", pricePerUnit: 8, supplierId: "ajman-central", category: "veg", stockQty: 4_800, reorderAt: 3_000, parLevel: 10_000 },
  { id: "bell-pepper", name: "Bell pepper", unit: "kg", pricePerUnit: 18, supplierId: "ajman-central", category: "veg", stockQty: 1_800, reorderAt: 1_500, parLevel: 6_000 },
  { id: "onion", name: "Onion", unit: "kg", pricePerUnit: 6, supplierId: "ajman-central", category: "veg", stockQty: 7_500, reorderAt: 5_000, parLevel: 20_000 },
  { id: "lemon", name: "Lemon", unit: "piece", pricePerUnit: 1, supplierId: "ajman-central", category: "fruit", stockQty: 40, reorderAt: 100, parLevel: 400 },
  { id: "avocado", name: "Avocado", unit: "piece", pricePerUnit: 6, supplierId: "ajman-central", category: "fruit", stockQty: 80, reorderAt: 60, parLevel: 200 },
]

const revenueHistory = Array.from({ length: 30 }, (_, i) => {
  const day = new Date("2026-04-22T00:00:00Z")
  day.setUTCDate(day.getUTCDate() + i)
  const base = 1800 + Math.round(Math.sin(i / 3) * 250)
  const weekend = day.getUTCDay() >= 5 ? 600 : 0
  const drift = i * 18
  return {
    date: day.toISOString().slice(0, 10),
    amount: base + weekend + drift,
  }
})

export const dietbox: Tenant = {
  id: "dietbox",
  currency: "AED",
  locale: "en-AE",
  demoKey: "k_a3f9b2c1",
  brand: {
    name: "DietBox",
    tagline: "Fresh diet meals, cooked daily.",
    logoUrl: "/diet-box/logo.jpg",
    accentColor: "#0F0F0F",
    accentForeground: "#FFFFFF",
    secondaryColor: "#E0FB1A",
    tertiaryColor: "#E11D2E",
    heroImageUrl: "/diet-box/6.webp",
  },
  contact: {
    phone: "+971 56 191 0887",
    instagram: "@Dietbox_restaurant",
    address: "CG32+GMM, Al Jerf 2, Ajman, UAE",
  },
  delivery: {
    pickupEnabled: true,
    pickupAddress: "CG32+GMM, Al Jerf 2, Ajman",
    zones: [
      { id: "ajman", name: "Ajman", fee: 100 },
      { id: "sharjah", name: "Sharjah", fee: 150 },
      { id: "dubai", name: "Dubai", fee: 200 },
    ],
    notes: "Daily delivery across your plan. 7–9pm to your door.",
  },
  packages,
  menu,
  suppliers,
  ingredients,
  schedule,
  reviews: {
    source: "Google",
    rating: 4.4,
    count: 249,
    items: [
      {
        name: "Bilal Dahcha",
        rating: 5,
        body: "Best diet food I had. I subscribed and lost 9 kg in one month — I recommend everyone to try.",
        timeAgo: "2 years ago",
      },
      {
        name: "Maryam",
        rating: 5,
        body: "Officially my favourite healthy eatery in Ajman. With every dish, the taste is more appetizing and flavorsome.",
        timeAgo: "3 years ago",
      },
      {
        name: "Saif Alfardan",
        rating: 5,
        body: "Ordered the mix pasta and risotto shrimp — food arrived hot. Taste, portion, and price are a 10 out of 10.",
        timeAgo: "1 year ago",
      },
      {
        name: "Jawaher Ali",
        rating: 5,
        body: "This place has the best healthy food to ever exist. Tried breakfast, lunch and dinner — everything is top notch.",
        timeAgo: "1 year ago",
      },
      {
        name: "Rama Hisham",
        rating: 5,
        body: "For monthly diet meal plans it's the best — money, taste and value wise. It's a love relationship at this point.",
        timeAgo: "2 years ago",
      },
      {
        name: "Younis Badr",
        rating: 5,
        body: "Best diet restaurant out here. 100% worth it.",
        timeAgo: "3 months ago",
      },
    ],
  },
  mock: {
    customers,
    orders,
    notifications,
    revenueHistory,
  },
}
