export type DeliveryDay = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun"

export type MealSlot = "breakfast" | "lunch" | "dinner" | "snack"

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

export type Tenant = {
  id: string
  currency: Currency
  locale: string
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
  planMenu: { day: number; slot: MealSlot; mealId: string }[]
}

export type MealItem = {
  id: string
  name: string
  imageUrl: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  ingredients: string[]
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
