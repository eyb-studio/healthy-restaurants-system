import type {
  Customer,
  MealItem,
  MealSlot,
  NotificationPreview,
  Order,
  Package,
  ScheduleEntry,
  Tenant,
} from "./types"

const menu: MealItem[] = [
  {
    id: "veggie-bowl",
    name: "Garden Veggie Bowl",
    imageUrl: "/placeholder/1.svg",
    kcal: 320,
    protein: 14,
    carbs: 38,
    fat: 12,
    ingredients: [],
    ingredientNotes: "Mixed greens, quinoa, roasted veggies, tahini",
    allergens: ["sesame"],
    swapAlternativeIds: ["med-quinoa", "lemon-chicken"],
    tags: ["vegan"],
  },
  {
    id: "med-quinoa",
    name: "Mediterranean Quinoa",
    imageUrl: "/placeholder/2.svg",
    kcal: 360,
    protein: 16,
    carbs: 34,
    fat: 18,
    ingredients: [],
    ingredientNotes: "Quinoa, spinach, feta, walnuts, honey",
    allergens: ["dairy", "nuts"],
    swapAlternativeIds: ["veggie-bowl", "lemon-chicken"],
    tags: ["vegetarian"],
  },
  {
    id: "lemon-chicken",
    name: "Lemon Herb Chicken",
    imageUrl: "/placeholder/3.svg",
    kcal: 430,
    protein: 46,
    carbs: 12,
    fat: 18,
    ingredients: [],
    ingredientNotes: "Chicken breast, lemon, herbs, broccoli",
    allergens: [],
    swapAlternativeIds: ["spicy-wrap", "salmon-plate"],
    tags: ["high-protein", "low-carb"],
  },
  {
    id: "salmon-plate",
    name: "Grilled Salmon Plate",
    imageUrl: "/placeholder/4.svg",
    kcal: 450,
    protein: 38,
    carbs: 14,
    fat: 26,
    ingredients: [],
    ingredientNotes: "Salmon, asparagus, lemon, olive oil",
    allergens: ["fish"],
    swapAlternativeIds: ["lemon-chicken", "lean-beef"],
    tags: ["high-protein", "omega-3"],
  },
  {
    id: "garden-caesar",
    name: "Garden Caesar",
    imageUrl: "/placeholder/5.svg",
    kcal: 380,
    protein: 32,
    carbs: 16,
    fat: 22,
    ingredients: [],
    ingredientNotes: "Chicken, romaine, parmesan, light dressing",
    allergens: ["dairy", "eggs", "gluten"],
    swapAlternativeIds: ["lemon-chicken", "spicy-wrap"],
  },
  {
    id: "spicy-wrap",
    name: "Spicy Chicken Wrap",
    imageUrl: "/placeholder/6.svg",
    kcal: 410,
    protein: 36,
    carbs: 32,
    fat: 16,
    ingredients: [],
    ingredientNotes: "Chicken, whole-wheat wrap, yogurt, hot sauce",
    allergens: ["gluten", "dairy"],
    swapAlternativeIds: ["lemon-chicken", "garden-caesar"],
    tags: ["high-protein"],
  },
  {
    id: "lean-beef",
    name: "Lean Beef Stir Fry",
    imageUrl: "/placeholder/7.svg",
    kcal: 470,
    protein: 42,
    carbs: 28,
    fat: 18,
    ingredients: [],
    ingredientNotes: "Lean beef, peppers, ginger, soy sauce",
    allergens: ["soy", "gluten"],
    swapAlternativeIds: ["salmon-plate", "lemon-chicken"],
    tags: ["high-protein"],
  },
  {
    id: "berry-snack",
    name: "Berry & Almond Snack",
    imageUrl: "/placeholder/8.svg",
    kcal: 220,
    protein: 8,
    carbs: 24,
    fat: 12,
    ingredients: [],
    ingredientNotes: "Berries, almonds, Greek yogurt",
    allergens: ["nuts", "dairy"],
    swapAlternativeIds: ["veggie-bowl", "med-quinoa"],
    tags: ["snack"],
  },
]

const breakfastIds = ["med-quinoa", "veggie-bowl"]
const mainIds = [
  "lemon-chicken",
  "salmon-plate",
  "garden-caesar",
  "spicy-wrap",
  "lean-beef",
]
const snackIds = ["berry-snack", "veggie-bowl"]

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

const OPTIONS_PER_SLOT: Record<MealSlot, number> = {
  breakfast: 2,
  lunch: 3,
  extra: 3,
  dinner: 2,
  snack: 2,
}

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
      // "extra" pulls from the mains pool so we have room for 3 options.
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

const schedule = buildSchedule("2026-05-22", 7, 30)

function makePackage({
  id,
  name,
  durationDays,
  mealsPerDay,
  price,
  badge,
}: {
  id: string
  name: string
  durationDays: number
  mealsPerDay: number
  price: number
  badge?: string
}): Package {
  const slots: MealSlot[] = []
  if (mealsPerDay >= 3) slots.push("breakfast")
  slots.push("lunch")
  if (mealsPerDay >= 2) slots.push("dinner")
  slots.push("snack")
  const totalMeals = durationDays * (mealsPerDay + 1)
  return {
    id,
    name,
    durationDays,
    mealsPerDay,
    includesSnack: true,
    mealSlots: slots,
    totalMeals,
    priceOneTime: Math.round(price * 1.12),
    priceSubscription: price,
    badge,
  }
}

const packages: Package[] = [
  makePackage({
    id: "5d-2",
    name: "Taste — 5 day",
    durationDays: 5,
    mealsPerDay: 2,
    price: 129,
  }),
  makePackage({
    id: "10d-3",
    name: "Reset — 10 day",
    durationDays: 10,
    mealsPerDay: 3,
    price: 249,
    badge: "Most popular",
  }),
  makePackage({
    id: "20d-3",
    name: "Lifestyle — 20 day",
    durationDays: 20,
    mealsPerDay: 3,
    price: 449,
    badge: "Best value",
  }),
]

const customers: Customer[] = [
  {
    id: "c-201",
    name: "Alex Morgan",
    email: "alex.m@example.com",
    joinedAt: "2026-03-10",
    status: "active",
    currentPackageId: "10d-3",
    subscriptionType: "recurring",
    allergens: ["nuts"],
    address: "12 Garden Street",
    pausedDaysUsed: 15,
  },
  {
    id: "c-202",
    name: "Priya Patel",
    email: "priya.p@example.com",
    joinedAt: "2026-02-22",
    status: "active",
    currentPackageId: "20d-3",
    subscriptionType: "recurring",
    allergens: [],
    address: "8 Park Avenue",
    pausedDaysUsed: 0,
  },
  {
    id: "c-203",
    name: "Jordan Lee",
    email: "jordan@example.com",
    joinedAt: "2026-04-04",
    status: "paused",
    currentPackageId: "5d-2",
    subscriptionType: "recurring",
    allergens: ["dairy"],
    address: "44 Oak Lane",
    pausedDaysUsed: 56,
  },
  {
    id: "c-204",
    name: "Sam Chen",
    email: "sam.c@example.com",
    joinedAt: "2026-05-01",
    status: "active",
    currentPackageId: "10d-3",
    subscriptionType: "one-time",
    allergens: ["shellfish"],
    address: "27 Maple Court",
    pausedDaysUsed: 0,
  },
  {
    id: "c-205",
    name: "Riley Adams",
    email: "riley@example.com",
    joinedAt: "2026-01-18",
    status: "active",
    currentPackageId: "20d-3",
    subscriptionType: "recurring",
    allergens: [],
    address: "5 Birch Way",
    pausedDaysUsed: 78,
  },
  {
    id: "c-206",
    name: "Mia Rodriguez",
    email: "mia.r@example.com",
    joinedAt: "2025-12-12",
    status: "cancelled",
    currentPackageId: "5d-2",
    subscriptionType: "recurring",
    allergens: ["gluten"],
    address: "61 Elm Street",
    pausedDaysUsed: 22,
  },
]

const orders: Order[] = [
  {
    id: "o-3401",
    customerId: "c-201",
    packageId: "10d-3",
    type: "recurring",
    createdAt: "2026-05-19",
    total: 249,
    status: "upcoming",
    deliveryDate: "2026-05-22",
  },
  {
    id: "o-3402",
    customerId: "c-202",
    packageId: "20d-3",
    type: "recurring",
    createdAt: "2026-05-18",
    total: 449,
    status: "upcoming",
    deliveryDate: "2026-05-22",
  },
  {
    id: "o-3403",
    customerId: "c-204",
    packageId: "10d-3",
    type: "one-time",
    createdAt: "2026-05-20",
    total: 279,
    status: "upcoming",
    deliveryDate: "2026-05-23",
  },
  {
    id: "o-3404",
    customerId: "c-205",
    packageId: "20d-3",
    type: "recurring",
    createdAt: "2026-05-15",
    total: 449,
    status: "delivered",
    deliveryDate: "2026-05-17",
  },
  {
    id: "o-3405",
    customerId: "c-203",
    packageId: "5d-2",
    type: "recurring",
    createdAt: "2026-05-12",
    total: 129,
    status: "delivered",
    deliveryDate: "2026-05-14",
  },
  {
    id: "o-3406",
    customerId: "c-201",
    packageId: "10d-3",
    type: "recurring",
    createdAt: "2026-04-30",
    total: 249,
    status: "delivered",
    deliveryDate: "2026-05-02",
  },
  {
    id: "o-3407",
    customerId: "c-206",
    packageId: "5d-2",
    type: "recurring",
    createdAt: "2026-04-28",
    total: 129,
    status: "cancelled",
    deliveryDate: "2026-04-30",
  },
]

const notifications: NotificationPreview[] = [
  {
    channel: "sms",
    to: "Alex",
    body: "Hey Alex — your meals ship Friday 🌱 Reply STOP to skip.",
    sentAt: "2026-05-20T08:02:00Z",
  },
  {
    channel: "email",
    to: "priya.p@example.com",
    subject: "Your week starts tomorrow",
    body: "Priya, we've prepped your week. First delivery 7–9pm Friday.",
    sentAt: "2026-05-19T17:30:00Z",
  },
  {
    channel: "sms",
    to: "Jordan",
    body: "Your plan is paused. Resume any time from your portal.",
    sentAt: "2026-05-18T11:14:00Z",
  },
  {
    channel: "email",
    to: "sam.c@example.com",
    subject: "We swapped a shellfish meal",
    body: "Per your allergy. Macros stayed within 30 kcal of the original.",
    sentAt: "2026-05-17T09:05:00Z",
  },
]

const revenueHistory = Array.from({ length: 30 }, (_, i) => {
  const day = new Date("2026-04-22T00:00:00Z")
  day.setUTCDate(day.getUTCDate() + i)
  const base = 480 + Math.round(Math.sin(i / 3) * 70)
  const weekend = day.getUTCDay() >= 5 ? 160 : 0
  const drift = i * 6
  return {
    date: day.toISOString().slice(0, 10),
    amount: base + weekend + drift,
  }
})

export const placeholder: Tenant = {
  id: "placeholder",
  currency: "USD",
  locale: "en-US",
  brand: {
    name: "Your Restaurant",
    tagline: "Drop your menu in — we handle the rest.",
    logoUrl: "",
    accentColor: "#16A34A",
    accentForeground: "#FFFFFF",
    heroImageUrl: "/placeholder/hero.svg",
  },
  contact: {
    phone: "+1 (555) 010-0000",
    instagram: "@your_restaurant",
    address: "Your city",
  },
  delivery: {
    pickupEnabled: true,
    pickupAddress: "Your pickup address",
    zones: [
      { id: "near", name: "Downtown", fee: 5 },
      { id: "mid", name: "Midtown", fee: 8 },
      { id: "far", name: "Outer", fee: 12 },
    ],
    notes: "Daily delivery on your schedule. We handle the logistics.",
  },
  packages,
  menu,
  suppliers: [],
  ingredients: [],
  schedule,
  mock: {
    customers,
    orders,
    notifications,
    revenueHistory,
  },
}
