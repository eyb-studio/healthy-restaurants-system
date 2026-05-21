import type {
  Customer,
  MealItem,
  MealSlot,
  NotificationPreview,
  Order,
  Package,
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
    ingredients: ["Basmati rice", "Tuna", "Lemon", "Coriander", "Shallot"],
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
      "Chicken breast",
      "Broccoli",
      "Red & yellow pepper",
      "Olive oil",
    ],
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
      "Chicken breast",
      "Romaine",
      "Parmesan",
      "Caesar dressing",
      "Croutons",
    ],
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
      "Kale",
      "Pomegranate",
      "Lemon",
      "Toasted seeds",
      "Olive oil",
    ],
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
      "Chicken breast",
      "Buffalo sauce",
      "Iceberg lettuce",
      "Greek yogurt drizzle",
    ],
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
      "Spinach",
      "Feta",
      "Walnut",
      "Red pepper",
      "Honey vinaigrette",
    ],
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
      "Penne",
      "Shrimp",
      "Tomato",
      "Garlic",
      "Parmesan",
      "Basil",
    ],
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
      "Atlantic salmon",
      "Asparagus",
      "Lemon",
      "Olive oil",
      "Black pepper",
    ],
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
      "Quinoa",
      "Chickpea",
      "Roasted pepper",
      "Cucumber",
      "Tahini",
    ],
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
      "Lean beef",
      "Bell pepper",
      "Broccoli",
      "Ginger",
      "Soy sauce",
    ],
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

function pickRotating(ids: string[], offset: number): string {
  return ids[offset % ids.length]!
}

function buildPlanMenu(
  durationDays: number,
  mealsPerDay: number,
  includesSnack: boolean
): { day: number; slot: MealSlot; mealId: string }[] {
  const entries: { day: number; slot: MealSlot; mealId: string }[] = []
  for (let day = 1; day <= durationDays; day++) {
    const slots: MealSlot[] = []
    if (mealsPerDay >= 3) slots.push("breakfast")
    slots.push("lunch")
    if (mealsPerDay >= 2) slots.push("dinner")
    if (mealsPerDay >= 4) slots.push("snack")
    if (includesSnack && !slots.includes("snack")) slots.push("snack")

    for (const slot of slots) {
      const pool =
        slot === "breakfast"
          ? breakfastIds
          : slot === "snack"
            ? snackIds
            : mainIds
      entries.push({
        day,
        slot,
        mealId: pickRotating(pool, day - 1 + slots.indexOf(slot)),
      })
    }
  }
  return entries
}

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
    planMenu: buildPlanMenu(durationDays, mealsPerDay, true),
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
    id: "20d-4",
    name: "Athlete — 20 day",
    durationDays: 20,
    mealsPerDay: 4,
    price: 1500,
  }),
  makePackage({
    id: "26d-2",
    name: "Starter — 26 day",
    durationDays: 26,
    mealsPerDay: 2,
    price: 1100,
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
  },
  {
    id: "c-102",
    name: "Omar Habib",
    email: "omar.h@example.ae",
    joinedAt: "2026-02-14",
    status: "active",
    currentPackageId: "20d-4",
    subscriptionType: "recurring",
    allergens: [],
    address: "Al Nahda, Sharjah",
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
  },
  {
    id: "c-106",
    name: "Khalid Al Hashimi",
    email: "khalid@example.ae",
    joinedAt: "2025-12-09",
    status: "cancelled",
    currentPackageId: "26d-2",
    subscriptionType: "recurring",
    allergens: [],
    address: "Al Qasimia, Sharjah",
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
    packageId: "20d-4",
    type: "recurring",
    createdAt: "2026-05-18",
    total: 1500,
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
    packageId: "26d-2",
    type: "recurring",
    createdAt: "2026-04-30",
    total: 1100,
    status: "cancelled",
    deliveryDate: "2026-05-02",
  },
  {
    id: "o-2408",
    customerId: "c-102",
    packageId: "20d-4",
    type: "recurring",
    createdAt: "2026-04-15",
    total: 1500,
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
