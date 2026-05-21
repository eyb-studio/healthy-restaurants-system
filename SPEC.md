# Healthy Restaurant System — Prototype Spec

Reference document for the white-label healthy-restaurant SaaS prototype.
Captures every decision made during the planning conversation so we can build,
revisit, and adjust scope without re-deciding things.

---

## 1. Overview

### What we are building

A **frontend-only Next.js prototype** of a white-label SaaS for healthy meal
restaurants. The product automates the daily repetitive operations of a healthy
meal restaurant — customer signup, plan selection, meal customization, payment,
delivery scheduling, owner reporting, and kitchen prep lists.

### Why we are building it

To sell. The prototype's only job is to let us walk into a healthy restaurant
with a laptop, run a 5–10 minute pitch, and convert the owner into a paying
customer. Every design decision is filtered through "does this help close a
sale in the room?"

### Constraint

- **No backend.** No auth, no database, no real payments, no API routes.
- Everything is client-side React with mock data sourced from per-tenant config
  files. State is in memory and resets on refresh (acceptable — and easy to
  reset between pitches).

### Audience

Owners and managers of small-to-mid healthy meal restaurants who currently run
their operation manually (DM orders, hand-counted macros, spreadsheet
scheduling).

---

## 2. Tech Stack

Already initialized — no changes proposed:

- **Monorepo**: Turborepo + pnpm workspaces
- **App**: `apps/web` — Next.js 16 (App Router, Turbopack), React 19
- **UI package**: `packages/ui` — shadcn/ui workspace, Tailwind v4
- **Theming**: `next-themes` (already installed), CSS variables for per-tenant
  brand accent
- **Icons**: `lucide-react` (already installed)
- **Motion**: Tailwind transitions + small `framer-motion` touches at key
  moments (macro footer updates, package selection, page transitions). Install
  only if/when needed.

---

## 3. White-Label Model

### Tenants in v1

| Tenant | Status | Notes |
|---|---|---|
| Tenant 1 — *name TBD* (working: "GreenBowl Kitchen") | Fleshed out | Showcase tenant. Unsplash food imagery. Used to prove the system works end-to-end and as a fallback brand. |
| Tenant 2 — *placeholder* | Template slot | Stays as a clean template until a real pitch is scheduled. Khaled provides the real restaurant's logo, menu, prices, brand color, tagline — we drop them in. |

Adding a new tenant must take ~5 minutes: copy a config file, edit values.

### How tenants are switched

URL segment: `/[tenant]/...` (e.g. `/greenbowl/order`, `/greenbowl/dashboard`).
A `<TenantProvider>` reads the segment, looks up the matching config object,
and injects:

- Brand identity (name, logo, tagline) into the UI
- CSS variables (`--brand-accent`, etc.) into the document so Tailwind utility
  classes pick up tenant colors
- Tenant-specific data (packages, menu, mock customers/orders) into pages

### Tenant config shape (sketch)

Lives in `apps/web/lib/tenants/<id>.ts`, one file per tenant, all conforming
to a shared `Tenant` type:

```ts
type Tenant = {
  id: string;                       // URL slug, e.g. "greenbowl"
  brand: {
    name: string;
    tagline: string;
    logoUrl: string;
    accentColor: string;            // hex, applied to --brand-accent
    heroImageUrl: string;
  };
  delivery: {
    days: ("mon"|"tue"|"wed"|"thu"|"fri"|"sat"|"sun")[];
    pickupEnabled: boolean;
    pickupAddress?: string;
  };
  packages: Package[];
  menu: MealItem[];
  mock: {
    customers: Customer[];
    orders: Order[];
    notifications: NotificationPreview[];
    revenueHistory: { date: string; amount: number }[];
  };
};

type Package = {
  id: string;
  name: string;                     // "Fit Starter"
  durationWeeks: 1 | 2 | 4;
  mealsPerDay: 1 | 2 | 3;           // breakfast/lunch/dinner combos
  mealSlots: ("breakfast"|"lunch"|"dinner")[];
  totalMeals: number;               // derived but stored
  priceOneTime: number;
  priceSubscription: number;        // subscribe-and-save price
  // Pre-planned menu the owner built. Customer reviews and swaps.
  planMenu: { day: number; slot: string; mealId: string }[];
};

type MealItem = {
  id: string;
  name: string;
  imageUrl: string;
  kcal: number;
  protein: number;                  // grams
  carbs: number;
  fat: number;
  ingredients: string[];
  allergens: ("gluten"|"dairy"|"nuts"|"eggs"|"soy"|"shellfish")[];
  swapAlternativeIds: string[];     // 2–3 meals customer can swap to
};

type Customer = {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  status: "active" | "paused" | "cancelled";
  currentPackageId: string;
  subscriptionType: "one-time" | "recurring";
  allergens: string[];
  address: string;
};

type Order = {
  id: string;
  customerId: string;
  packageId: string;
  type: "one-time" | "recurring";
  createdAt: string;
  total: number;
  status: "upcoming" | "delivered" | "cancelled";
  deliveryDate: string;
};

type NotificationPreview = {
  channel: "sms" | "email";
  to: string;
  subject?: string;
  body: string;
  sentAt: string;
};
```

---

## 4. Visual Design

### Principles

- **One primary action per screen.** Never make the user hunt for the next
  step.
- **Heavy whitespace, big readable type.** Premium feel, easy to demo on a
  laptop projector.
- **Neutral palette + single brand accent.** The tenant's color appears
  sparingly (CTAs, active states, charts). Everything else is neutral.
- **Top nav only.** No sidebars — they eat horizontal space and look
  enterprise-y.
- **No clutter.** No testimonials, no FAQ, no blog, no badges, no social
  proof shelves. Strip everything that isn't load-bearing for the pitch.

### Theming

- **Light + dark mode** via `next-themes`, system toggle in nav.
- Brand accent applied as a CSS variable per tenant, used by shadcn primitives.

### Motion

Subtle and refined:

- Page transitions (fade/slide on route change)
- Button feedback (scale/opacity on press)
- Gentle stagger on card grids
- Smooth count-up on macro footer when meals are swapped

No scroll-driven hero effects, no parallax, no heavy choreography.

### Device priority

- **Desktop-first.** The pitch happens on a laptop.
- **Mobile responsive** — layouts don't break — but mobile is not the polish
  priority.

---

## 5. Routes Map

| Route | Purpose |
|---|---|
| `/` | Redirects to `/demos` for now (no SaaS pitch page in v1) |
| `/demos` | Quick-jump index of available tenants |
| `/[tenant]` | White-labeled marketing landing |
| `/[tenant]/order` | 3-step customer journey (the wow moment) |
| `/[tenant]/account/login` | Magic-link mock entry |
| `/[tenant]/account` | Customer portal (next delivery, pause/skip/cancel) |
| `/[tenant]/dashboard` | Owner dashboard |
| `/[tenant]/dashboard/customers/[id]` | Customer detail page (tabs) |
| `/[tenant]/kitchen` | Today's prep list |

### Navigation between views during demo

A **hidden floating "demo switcher" button** sits in the bottom-right of every
page. Only Khaled notices it. One click opens a small menu with:

- Customer side: Landing / Order / Account
- Owner side: Dashboard / Kitchen
- Tenant switcher (toggle between Tenant 1 and Tenant 2)

This preserves the illusion that customers and owners use separate apps,
while letting Khaled pivot mid-pitch in one click.

---

## 6. Customer Experience

### 6.1 Landing (`/[tenant]`)

Single scroll, minimal sections:

1. **Top nav**: tenant logo (left), `Order now` CTA (right). Nothing else.
2. **Hero**: tenant name (large), one-line tagline, single CTA "Start your
   week →", hero food image to the side.
3. **How it works**: three columns (Pick a package · Review your meals · Get
   delivered).
4. **Sample meals**: four meal cards from the menu (image, name, kcal,
   protein).
5. **Packages**: the owner's package cards with prices.
6. **Footer**: minimal.

No testimonials. No FAQ. No blog. No social shelves.

### 6.2 Customer journey (`/[tenant]/order`) — the wow moment

Three steps, each with one primary CTA. Progress dots at the top. Sticky
macro footer (calm, neutral) visible on steps 2 and 3.

**Step 1 — Choose your package**

- Grid of the owner's packages.
- Each card shows: name, duration (weeks), meals per day, total meals, total
  price, per-meal breakdown ($89/wk · $11/meal).
- Toggle at the top: **One-time** vs **Subscribe & save** — flips prices live
  on every card.
- Tap a card → primary CTA "Continue".

**Step 2 — Review your meal plan**

- Daily layout. If `mealsPerDay > 1`, meals are grouped by slot
  (Breakfast / Lunch / Dinner).
- Each meal card is minimal: image, name, kcal, protein.
- **Tap a card** opens a modal/drawer with:
  - Full image, name, ingredients, allergen icons (gluten, dairy, nuts, etc.)
  - Full macros (kcal/protein/carbs/fat)
  - **Swap** button → pick from 2–3 alternatives the owner pre-defined
  - **Customize** flags → checkboxes: "no nuts", "no dairy", "less spice"
  - "Save" closes the modal and updates the card
- **Sticky macro footer** at the bottom: live-updated weekly totals (kcal /
  protein / carbs / fat). Animates gently on change.
- Primary CTA: "Continue to checkout".

**Step 3 — Delivery + Pay**

- **Fulfillment toggle**: Delivery (default) vs Pickup.
  - If Delivery: shows fixed delivery days the owner set
    ("You'll receive deliveries on Mondays & Thursdays") + address fields.
  - If Pickup: shows pickup address + "Order ready by 5pm on delivery days".
- Name, email.
- Fake card form (Stripe-style visuals, no real submission).
- "Place order" → confirmation screen with a "View your portal" CTA that
  deep-links to `/[tenant]/account`.

**Auto-fill demo button**: a small "▶ Auto-fill demo" button on each step,
visible to Khaled, that fills the step's fields with realistic values so the
pitch doesn't stall typing.

### 6.3 Customer portal

**`/[tenant]/account/login`** — magic link mock

- Single email field.
- "Send me a link" button.
- After click: shows "Check your email" state, then auto-redirects to the
  portal after a 1-second delay. Sells the no-password UX without making
  Khaled wait for a real email.

**`/[tenant]/account`** — portal

- **Next delivery card**: when, what (meal names), tracking placeholder.
- **Current plan**: package name, status (Active / Paused / Cancelled).
- **Action buttons**, all functional in mock state:
  - **Pause subscription** — flips status, shows "Resume" button.
  - **Skip next week** — adds a "Skipped: next week" note, deliveries shift.
  - **Cancel** — confirmation dialog, then status flips to Cancelled.
- **Meal plan view**: read-only view of the upcoming week's meals.

---

## 7. Owner Experience

### 7.1 Dashboard (`/[tenant]/dashboard`)

One scroll, four sections:

1. **Stat cards row** (four cards):
   - Active subscriptions
   - One-time orders this week
   - Monthly revenue
   - Meals to prep today
2. **Revenue chart**: clean area chart, last 30 days, using tenant accent
   color.
3. **Recent notifications card**: three-to-four mocked SMS/email previews
   customers received this week ("Hey Sarah — your meals ship Monday 🌱"…).
   Sells the automation story.
4. **Recent orders table**: customer name, package, type (sub/one-time),
   total, status, date. Clicking a row navigates to the customer detail page.

**Action buttons** ("Pause subscription", "Issue refund", "Mark delivered")
appear throughout but are disabled with tooltips: *"Available in your full
version"*. Lets Khaled talk about features without building them.

### 7.2 Customer detail (`/[tenant]/dashboard/customers/[id]`)

Full-screen page (not a drawer) with:

- **Header**: name, email, status badge, current package, allergens.
- **Tabs**:
  - **Plan** — current package, this week's meals, next delivery
  - **Orders** — order history list
  - **Billing** — mock invoices, payment method placeholder

### 7.3 Kitchen view (`/[tenant]/kitchen`)

- **Today's date**, large.
- **Prep list**: rows of `Meal name × quantity`, sorted by quantity descending.
- **Tap a row to expand**: customer names + allergy flags inline.
- **"Mark all prepared"** button at the bottom (mock-only).

---

## 8. Demo Logistics

### Pitch order

1. **Landing** — "this is what your customers see when they visit your site"
2. **Customer journey** — "this is how they order in under 60 seconds" *(the
   wow moment — over-invest here)*
3. **Owner dashboard** — "this is what YOU see day-to-day"
4. **Kitchen view** — "this is what the kitchen sees this morning"

### Target pitch length

5–10 minutes. Every screen has to land in under 60 seconds. Anything that
doesn't help close the sale gets cut.

### The wow moment

The customer journey. Polish this disproportionately — meal animations, swap
modal smoothness, macro footer count-up. This is what makes the owner say
"yes, I need this."

---

## 9. Explicitly Out of Scope (v1)

Listed so we don't second-guess these later:

- No backend, no real auth, no real payments
- No owner setup flow (no "Menu Manager" / "Package Builder" screens) —
  tenants are pre-configured
- No real owner actions (view-only with disabled-button hints)
- No SaaS pitch page for the product itself (`/` is just a redirect)
- No testimonials, FAQ, blog, social proof, or trust badges on the landing
- No promo codes, referrals, or discounts beyond "Subscribe & save"
- No multi-currency (USD only)
- No multi-language (English only)
- No notifications inside the customer portal (notifications live on the
  owner dashboard only)
- No real email sending for the magic link (auto-redirect mock)
- No multiple delivery time slots — fixed days only
- No inventory tracking in kitchen view

---

## 10. Build Phases

Each phase produces working, demo-able UI. Khaled can review and redirect
between phases.

| Phase | Scope | Why first |
|---|---|---|
| 1 | Tenant infrastructure: `<TenantProvider>`, `/[tenant]` dynamic route, CSS variable theming, dark mode toggle, demo switcher shell | Everything else depends on this |
| 2 | Tenant 1 config (GreenBowl) with realistic packages, menu, mock customers/orders/notifications | Provides data for every subsequent screen |
| 3 | Landing page (`/[tenant]`) | First screen in the pitch, sets the visual tone |
| 4 | **Customer journey** (`/[tenant]/order`) — all 3 steps, swap modal, macro footer | The wow moment — over-invest here |
| 5 | Owner dashboard (`/[tenant]/dashboard`) — stat cards, chart, notifications, orders table | Second pitch screen |
| 6 | Customer detail page with three tabs | Click-through depth from dashboard |
| 7 | Kitchen view (`/[tenant]/kitchen`) | Closes the pitch |
| 8 | Customer portal (login + portal screen) | Sells the self-serve story; lowest pitch priority |
| 9 | Tenant 2 template + `/demos` index polish | Final polish, real restaurant data plugged in here when Khaled has it |

---

## 11. Open / Deferred Decisions

Things we did not lock down — to be decided when we get there or when real
restaurant data arrives:

- Final name for Tenant 1 ("GreenBowl Kitchen" working title)
- Real restaurant data for Tenant 2 (logo, brand color, full menu, prices,
  delivery zone, package definitions) — provided by Khaled per pitch
- Whether to add a "Build a package" owner flow later (only if owners ask
  about it in early pitches)
- Whether to support phone-first responsive polish (only if Khaled starts
  handing the phone to owners during demos)
- Currency / localization (English + USD for v1; revisit per market)
