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
    id: "black-bun-beef-burger",
    name: "Black Bun Beef Burger",
    imageUrl: "/healthy-barn/1.jpeg",
    kcal: 520,
    protein: 34,
    carbs: 38,
    fat: 26,
    ingredients: [
      { ingredientId: "beef-mince", grams: 150 },
      { ingredientId: "feta", grams: 30 },
      { ingredientId: "tomato", grams: 30 },
    ],
    ingredientNotes: "Charcoal brioche bun, caramelised onion, lettuce, house sauce",
    allergens: ["gluten", "dairy", "eggs"],
    swapAlternativeIds: ["vegan-burger", "fajita-wrap"],
    tags: ["signature", "high-protein"],
  },
  {
    id: "nacho-biscuits",
    name: "Nacho Biscuits & Guac",
    imageUrl: "/healthy-barn/2.jpg",
    kcal: 280,
    protein: 9,
    carbs: 24,
    fat: 16,
    ingredients: [
      { ingredientId: "tomato", grams: 40 },
      { ingredientId: "labneh", grams: 30 },
    ],
    ingredientNotes: "Baked nacho biscuits, avocado guacamole, pico de gallo",
    allergens: ["gluten", "dairy"],
    swapAlternativeIds: ["avocado-toast", "acai-bowl"],
    tags: ["snack", "shareable"],
  },
  {
    id: "vegan-burger",
    name: "Vegan Burger & Fries",
    imageUrl: "/healthy-barn/3.jpg",
    kcal: 480,
    protein: 20,
    carbs: 54,
    fat: 22,
    ingredients: [
      { ingredientId: "chickpeas-dried", grams: 80 },
      { ingredientId: "sweet-potato", grams: 120 },
    ],
    ingredientNotes: "Black bean patty, whole-wheat bun, vegan cheese, house pickle",
    allergens: ["gluten", "soy"],
    swapAlternativeIds: ["black-bun-beef-burger", "buddha-bowl"],
    tags: ["vegan"],
  },
  {
    id: "fajita-wrap",
    name: "Fiery Fajita Wrap",
    imageUrl: "/healthy-barn/4.jpeg",
    kcal: 450,
    protein: 30,
    carbs: 38,
    fat: 20,
    ingredients: [
      { ingredientId: "chicken-breast", grams: 130 },
      { ingredientId: "pita-bread", grams: 1 },
      { ingredientId: "tomato", grams: 30 },
      { ingredientId: "feta", grams: 25 },
    ],
    ingredientNotes: "Spinach tortilla swap, bell peppers, onion, chipotle sauce",
    allergens: ["gluten", "dairy"],
    swapAlternativeIds: ["mediterranean-wrap", "pesto-chicken-pasta"],
    tags: ["spicy", "signature"],
  },
  {
    id: "risotto-citrus",
    name: "Citrus Risotto",
    imageUrl: "/healthy-barn/5.jpg",
    kcal: 420,
    protein: 14,
    carbs: 58,
    fat: 14,
    ingredients: [
      { ingredientId: "basmati-rice", grams: 100 },
      { ingredientId: "feta", grams: 30 },
      { ingredientId: "lemon", grams: 1 },
      { ingredientId: "parsley", grams: 15 },
    ],
    ingredientNotes: "Arborio rice swap, orange zest, white wine reduction",
    allergens: ["dairy"],
    swapAlternativeIds: ["pesto-chicken-pasta", "buddha-bowl"],
    tags: ["signature", "vegetarian"],
  },
  {
    id: "pesto-chicken-pasta",
    name: "Pesto Chicken Pasta",
    imageUrl: "/healthy-barn/6.jpeg",
    kcal: 510,
    protein: 38,
    carbs: 48,
    fat: 20,
    ingredients: [
      { ingredientId: "chicken-breast", grams: 150 },
      { ingredientId: "walnuts", grams: 20 },
      { ingredientId: "tomato", grams: 60 },
      { ingredientId: "feta", grams: 20 },
    ],
    ingredientNotes: "Whole-wheat penne, basil pesto, cherry tomatoes",
    allergens: ["gluten", "dairy", "nuts"],
    swapAlternativeIds: ["risotto-citrus", "mediterranean-wrap"],
    tags: ["high-protein", "signature"],
  },
  {
    id: "acai-bowl",
    name: "Açaí Power Bowl",
    imageUrl: "/healthy-barn/7.jpg",
    kcal: 320,
    protein: 9,
    carbs: 54,
    fat: 9,
    ingredients: [
      { ingredientId: "rolled-oats", grams: 30 },
    ],
    ingredientNotes: "Açaí, banana, strawberry, coconut shavings, honey",
    allergens: ["gluten", "nuts"],
    swapAlternativeIds: ["avocado-toast", "nacho-biscuits"],
    tags: ["breakfast", "vegetarian"],
  },
  {
    id: "avocado-toast",
    name: "Avocado Toast & Eggs",
    imageUrl: "/healthy-barn/8.webp",
    kcal: 380,
    protein: 19,
    carbs: 34,
    fat: 20,
    ingredients: [
      { ingredientId: "egg", grams: 2 },
      { ingredientId: "pita-bread", grams: 1 },
      { ingredientId: "lemon", grams: 1 },
    ],
    ingredientNotes: "Sourdough swap, smashed avocado, chili flakes, microgreens",
    allergens: ["gluten", "eggs"],
    swapAlternativeIds: ["acai-bowl", "buddha-bowl"],
    tags: ["breakfast", "high-protein"],
  },
  {
    id: "buddha-bowl",
    name: "Barn Buddha Bowl",
    imageUrl: "/healthy-barn/9.webp",
    kcal: 410,
    protein: 18,
    carbs: 50,
    fat: 16,
    ingredients: [
      { ingredientId: "basmati-rice", grams: 80 },
      { ingredientId: "chickpeas-dried", grams: 60 },
      { ingredientId: "sweet-potato", grams: 100 },
      { ingredientId: "tahini", grams: 20 },
    ],
    ingredientNotes: "Brown rice swap, roasted kale, pickled red onion",
    allergens: ["sesame"],
    swapAlternativeIds: ["mediterranean-wrap", "vegan-burger"],
    tags: ["vegan", "high-fiber"],
  },
  {
    id: "mediterranean-wrap",
    name: "Mediterranean Wrap",
    imageUrl: "/healthy-barn/10.webp",
    kcal: 380,
    protein: 22,
    carbs: 38,
    fat: 16,
    ingredients: [
      { ingredientId: "chicken-breast", grams: 120 },
      { ingredientId: "pita-bread", grams: 1 },
      { ingredientId: "cucumber", grams: 50 },
      { ingredientId: "tomato", grams: 40 },
      { ingredientId: "feta", grams: 30 },
      { ingredientId: "tahini", grams: 15 },
    ],
    ingredientNotes: "Whole-wheat tortilla swap, hummus, fresh mint",
    allergens: ["gluten", "dairy", "sesame"],
    swapAlternativeIds: ["fajita-wrap", "buddha-bowl"],
    tags: ["mediterranean", "high-protein"],
  },
]

const breakfastIds = ["acai-bowl", "avocado-toast"]
const mainIds = [
  "black-bun-beef-burger",
  "vegan-burger",
  "fajita-wrap",
  "risotto-citrus",
  "pesto-chicken-pasta",
  "buddha-bowl",
  "mediterranean-wrap",
]
const snackIds = ["nacho-biscuits", "acai-bowl"]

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
  // Full slot set seeded so the owner can prep across the day even though
  // current packages only consume breakfast/lunch/dinner — leaves room to
  // add snack/extra packages later without backfilling the schedule.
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

  const totalMeals = durationDays * mealsPerDay

  return {
    id,
    name,
    durationDays,
    mealsPerDay,
    includesSnack: false,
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
    id: "7d-2",
    name: "Lean Week",
    durationDays: 7,
    mealsPerDay: 2,
    price: 450,
  }),
  makePackage({
    id: "7d-3",
    name: "Active Week",
    durationDays: 7,
    mealsPerDay: 3,
    price: 630,
    badge: "Most popular",
  }),
  makePackage({
    id: "30d-2",
    name: "Lean Month",
    durationDays: 30,
    mealsPerDay: 2,
    price: 1560,
  }),
  makePackage({
    id: "30d-3",
    name: "Active Month",
    durationDays: 30,
    mealsPerDay: 3,
    price: 2160,
    badge: "Best value",
  }),
  makePackage({
    id: "30d-custom",
    name: "Custom macros — Month",
    durationDays: 30,
    mealsPerDay: 3,
    price: 2520,
    badge: "Built for you",
    customMacro: true,
  }),
]

const customers: Customer[] = [
  {
    id: "hb-201",
    name: "Layla Al Mansouri",
    email: "layla.m@example.ae",
    joinedAt: "2026-03-18",
    status: "active",
    currentPackageId: "30d-3",
    subscriptionType: "recurring",
    allergens: ["nuts"],
    address: "Al Jerf 2, Ajman",
    pausedDaysUsed: 24,
  },
  {
    id: "hb-202",
    name: "Yousef Ibrahim",
    email: "yousef.i@example.ae",
    joinedAt: "2026-04-02",
    status: "active",
    currentPackageId: "7d-3",
    subscriptionType: "recurring",
    allergens: [],
    address: "Al Nuaimia, Ajman",
    pausedDaysUsed: 0,
  },
  {
    id: "hb-203",
    name: "Fatima Al Zaabi",
    email: "fatima.z@example.ae",
    joinedAt: "2026-02-25",
    status: "paused",
    currentPackageId: "30d-2",
    subscriptionType: "recurring",
    allergens: ["dairy"],
    address: "Al Mowaihat, Ajman",
    pausedDaysUsed: 90,
  },
  {
    id: "hb-204",
    name: "Khalid Naser",
    email: "k.naser@example.ae",
    joinedAt: "2026-01-30",
    status: "active",
    currentPackageId: "30d-3",
    subscriptionType: "recurring",
    allergens: [],
    address: "Al Nahda, Sharjah",
    pausedDaysUsed: 7,
  },
  {
    id: "hb-205",
    name: "Aisha Al Otaibi",
    email: "aisha.o@example.ae",
    joinedAt: "2026-05-08",
    status: "active",
    currentPackageId: "7d-3",
    subscriptionType: "one-time",
    allergens: ["shellfish"],
    address: "Al Rashidiya, Ajman",
    pausedDaysUsed: 0,
  },
  {
    id: "hb-206",
    name: "Hamad Bin Sulayem",
    email: "hamad@example.ae",
    joinedAt: "2025-12-22",
    status: "cancelled",
    currentPackageId: "7d-2",
    subscriptionType: "recurring",
    allergens: [],
    address: "Al Qasimia, Sharjah",
    pausedDaysUsed: 30,
  },
]

const orders: Order[] = [
  {
    id: "hb-3401",
    customerId: "hb-201",
    packageId: "30d-3",
    type: "recurring",
    createdAt: "2026-05-19",
    total: 2160,
    status: "upcoming",
    deliveryDate: "2026-05-22",
  },
  {
    id: "hb-3402",
    customerId: "hb-202",
    packageId: "7d-3",
    type: "recurring",
    createdAt: "2026-05-20",
    total: 630,
    status: "upcoming",
    deliveryDate: "2026-05-22",
  },
  {
    id: "hb-3403",
    customerId: "hb-205",
    packageId: "7d-3",
    type: "one-time",
    createdAt: "2026-05-19",
    total: 695,
    status: "upcoming",
    deliveryDate: "2026-05-23",
  },
  {
    id: "hb-3404",
    customerId: "hb-204",
    packageId: "30d-3",
    type: "recurring",
    createdAt: "2026-05-15",
    total: 2160,
    status: "delivered",
    deliveryDate: "2026-05-17",
  },
  {
    id: "hb-3405",
    customerId: "hb-203",
    packageId: "30d-2",
    type: "recurring",
    createdAt: "2026-05-12",
    total: 1560,
    status: "delivered",
    deliveryDate: "2026-05-14",
  },
  {
    id: "hb-3406",
    customerId: "hb-201",
    packageId: "30d-3",
    type: "recurring",
    createdAt: "2026-04-19",
    total: 2160,
    status: "delivered",
    deliveryDate: "2026-04-21",
  },
  {
    id: "hb-3407",
    customerId: "hb-206",
    packageId: "7d-2",
    type: "recurring",
    createdAt: "2026-04-28",
    total: 450,
    status: "cancelled",
    deliveryDate: "2026-04-30",
  },
  {
    id: "hb-3408",
    customerId: "hb-202",
    packageId: "7d-3",
    type: "recurring",
    createdAt: "2026-04-30",
    total: 630,
    status: "delivered",
    deliveryDate: "2026-05-02",
  },
]

const notifications: NotificationPreview[] = [
  {
    channel: "sms",
    to: "Layla",
    body: "Hey Layla — your Healthy Barn meals ship Friday 🌿 Reply STOP to skip.",
    sentAt: "2026-05-20T08:10:00Z",
  },
  {
    channel: "email",
    to: "yousef.i@example.ae",
    subject: "Your Active Week starts tomorrow",
    body: "Yousef, your week is prepped. First delivery 11am–2pm Friday in Al Nuaimia.",
    sentAt: "2026-05-19T18:00:00Z",
  },
  {
    channel: "sms",
    to: "Fatima",
    body: "Your plan is paused — pick back up any time from your portal.",
    sentAt: "2026-05-18T13:22:00Z",
  },
  {
    channel: "email",
    to: "aisha.o@example.ae",
    subject: "We adjusted your wrap to skip shrimp",
    body: "Per your shellfish allergy. Macros stayed within 20 kcal of the original.",
    sentAt: "2026-05-17T10:40:00Z",
  },
]

const suppliers: Supplier[] = [
  {
    id: "al-wahda-wholesale",
    name: "Al Wahda Wholesale",
    contact: "Hassan · +971 50 444 0921",
  },
  {
    id: "al-ain-farms",
    name: "Al Ain Farms",
    contact: "Farm sales · +971 3 768 8888",
  },
  {
    id: "lulu-foodservice",
    name: "Lulu Foodservice",
    contact: "uae-foodservice@lulugroup.com",
  },
]

// Prices in AED. Healthy Barn skews more produce-heavy; sources lean
// local-farm for dairy/eggs and Lulu for pantry.
const ingredients: Ingredient[] = [
  // proteins
  { id: "chicken-breast", name: "Chicken breast (skinless)", unit: "kg", pricePerUnit: 32, supplierId: "al-wahda-wholesale", category: "protein" },
  { id: "chicken-thigh", name: "Chicken thigh", unit: "kg", pricePerUnit: 26, supplierId: "al-wahda-wholesale", category: "protein" },
  { id: "beef-mince", name: "Lean beef mince", unit: "kg", pricePerUnit: 48, supplierId: "al-wahda-wholesale", category: "protein" },
  { id: "lamb-leg", name: "Lamb leg", unit: "kg", pricePerUnit: 70, supplierId: "al-wahda-wholesale", category: "protein" },
  { id: "salmon-fillet", name: "Salmon fillet", unit: "kg", pricePerUnit: 85, supplierId: "al-wahda-wholesale", category: "protein" },
  { id: "hammour", name: "Hammour fillet", unit: "kg", pricePerUnit: 65, supplierId: "al-wahda-wholesale", category: "protein" },
  { id: "chickpeas-dried", name: "Chickpeas (dried)", unit: "kg", pricePerUnit: 10, supplierId: "lulu-foodservice", category: "protein" },
  { id: "lentils-red", name: "Red lentils", unit: "kg", pricePerUnit: 12, supplierId: "lulu-foodservice", category: "protein" },

  // dairy & eggs — Al Ain Farms
  { id: "egg", name: "Egg (whole)", unit: "piece", pricePerUnit: 0.9, supplierId: "al-ain-farms", category: "dairy" },
  { id: "greek-yogurt", name: "Greek yogurt", unit: "kg", pricePerUnit: 30, supplierId: "al-ain-farms", category: "dairy" },
  { id: "labneh", name: "Labneh", unit: "kg", pricePerUnit: 26, supplierId: "al-ain-farms", category: "dairy" },
  { id: "feta", name: "Feta cheese", unit: "kg", pricePerUnit: 52, supplierId: "al-ain-farms", category: "dairy" },

  // carbs
  { id: "basmati-rice", name: "Basmati rice", unit: "kg", pricePerUnit: 13, supplierId: "lulu-foodservice", category: "carb" },
  { id: "freekeh", name: "Freekeh", unit: "kg", pricePerUnit: 18, supplierId: "lulu-foodservice", category: "carb" },
  { id: "bulgur", name: "Bulgur wheat", unit: "kg", pricePerUnit: 12, supplierId: "lulu-foodservice", category: "carb" },
  { id: "rolled-oats", name: "Rolled oats", unit: "kg", pricePerUnit: 16, supplierId: "lulu-foodservice", category: "carb" },
  { id: "sweet-potato", name: "Sweet potato", unit: "kg", pricePerUnit: 9, supplierId: "al-wahda-wholesale", category: "carb" },
  { id: "pita-bread", name: "Pita bread", unit: "piece", pricePerUnit: 0.6, supplierId: "lulu-foodservice", category: "carb" },

  // fats / oils
  { id: "olive-oil", name: "Extra-virgin olive oil", unit: "l", pricePerUnit: 38, supplierId: "lulu-foodservice", category: "fat" },
  { id: "tahini", name: "Tahini", unit: "kg", pricePerUnit: 32, supplierId: "lulu-foodservice", category: "fat" },
  { id: "walnuts", name: "Walnuts", unit: "kg", pricePerUnit: 70, supplierId: "lulu-foodservice", category: "fat" },

  // veg & fruit
  { id: "tomato", name: "Tomato", unit: "kg", pricePerUnit: 9, supplierId: "al-wahda-wholesale", category: "veg" },
  { id: "cucumber", name: "Cucumber", unit: "kg", pricePerUnit: 8, supplierId: "al-wahda-wholesale", category: "veg" },
  { id: "parsley", name: "Parsley (fresh)", unit: "kg", pricePerUnit: 18, supplierId: "al-wahda-wholesale", category: "veg" },
  { id: "lemon", name: "Lemon", unit: "piece", pricePerUnit: 1, supplierId: "al-wahda-wholesale", category: "fruit" },
  { id: "pomegranate", name: "Pomegranate", unit: "piece", pricePerUnit: 7, supplierId: "al-wahda-wholesale", category: "fruit" },
]

const revenueHistory = Array.from({ length: 30 }, (_, i) => {
  const day = new Date("2026-04-22T00:00:00Z")
  day.setUTCDate(day.getUTCDate() + i)
  const base = 1100 + Math.round(Math.sin(i / 4) * 180)
  const weekend = day.getUTCDay() >= 5 ? 420 : 0
  const drift = i * 14
  return {
    date: day.toISOString().slice(0, 10),
    amount: base + weekend + drift,
  }
})

export const healthyBarn: Tenant = {
  id: "healthy-barn",
  currency: "AED",
  locale: "en-AE",
  demoKey: "k_8d72e4f5",
  brand: {
    name: "Healthy Barn",
    tagline: "Fresh real food, made daily.",
    logoUrl: "/healthy-barn/logo.jpg",
    accentColor: "#2D5C3A",
    accentForeground: "#FFFFFF",
    secondaryColor: "#F4ECDA",
    tertiaryColor: "#B8412C",
    heroImageUrl: "/healthy-barn/1.jpeg",
  },
  contact: {
    address: "Al Jerf 2, Ajman, UAE",
  },
  delivery: {
    pickupEnabled: true,
    pickupAddress: "Al Jerf 2, Ajman",
    zones: [
      { id: "ajman", name: "Ajman", fee: 100 },
      { id: "sharjah", name: "Sharjah", fee: 150 },
      { id: "dubai", name: "Dubai", fee: 200 },
    ],
    notes: "Dine-in, drive-through, and no-contact delivery. 11am–10pm daily.",
  },
  packages,
  menu,
  suppliers,
  ingredients,
  schedule,
  reviews: {
    source: "Google",
    rating: 4.7,
    count: 44,
    items: [
      {
        name: "Kamilla Limak",
        rating: 5,
        body: "Super sweet staff. Delicious and fresh! The black bun beef burger was juicy and full of flavor. The nacho biscuits with guacamole are a great combo, and the strawberry kiwi whey was super refreshing.",
        timeAgo: "9 months ago",
      },
      {
        name: "Amir Abdu",
        rating: 5,
        body: "Healthy Barn never disappoints! Always fresh and tasty, the place feels really clean, and the staff are warm and friendly. I'd recommend it to anyone looking for good healthy food.",
        timeAgo: "8 months ago",
      },
      {
        name: "Mahra K",
        rating: 5,
        body: "I ordered the vegan burger and fries and it was a delicious meal! Would definitely order again.",
        timeAgo: "4 months ago",
      },
      {
        name: "Isma Mukumbya",
        rating: 5,
        body: "Had the fiery fajita wrap — it makes the mouth watery, so good 👍",
        timeAgo: "8 months ago",
      },
      {
        name: "Maitha Alraeesi",
        rating: 5,
        body: "I tried the citrus risotto a few times — it's so good 💯💯",
        timeAgo: "8 months ago",
      },
      {
        name: "Adel Alhashmi",
        rating: 5,
        body: "Delicious and healthy food. Excellent.",
        timeAgo: "5 months ago",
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
