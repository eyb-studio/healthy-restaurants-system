# Spec V2 — Real-world feedback round 1

Reference document for the second wave of features driven by **real
restaurant-owner feedback** collected during in-person pitches (May 2026 —
DietBox visit and Healthy Barn visit).

This document is **additive** to the current codebase. Where it conflicts
with the original `SPEC.md`, the V2 wins and the code is the source of truth
(per the project memory note: "trust code over SPEC.md").

---

## 0. Why this exists

We pitched two real Ajman restaurants. Both showed interest. DietBox is
about to receive an updated link. Their feedback shaped twelve new
requirements that fundamentally upgrade the product from "polished prototype"
to "credible sales-ready demo" — most importantly by introducing **real
operational mechanics** that owners recognise: pause caps, cancellation
fees, ingredient costing, kitchen-controlled meal options, and customer
macros.

Goal stays unchanged: walk into a healthy restaurant, run a 5–10 min pitch,
close the conversation. But the bar is now higher — owners are asking
operational questions, not just admiring screens.

---

## 1. Twelve new requirements (master list)

| # | Requirement | Phase |
|---|---|---|
| 1 | Per-tenant link gating (soft, URL-key based) | A |
| 2 | Pause cap — cumulative 90 days/subscription | A |
| 3 | Cancellation deduction — % off refundable remainder, per-tenant config | A |
| 4 | Customer allergy profile + system-wide allergy filtering | A |
| 5 | Customer per-meal notes (200 chars, per delivery instance) | A |
| 6 | Lock window — per-tenant configurable hours, default 24h | A |
| 7 | Slot naming rule — position-based (Breakfast / Lunch / Dinner / Snack / Meal N) | A |
| 8 | Ingredient + Supplier model with per-unit pricing | B |
| 9 | Meal cost auto-calculated from ingredients × portions (admin-visible) | B |
| 10 | Kitchen-defined OPTIONS per (day, slot) — admin picks 1–N from menu | B |
| 11 | Macro calculator + custom macros + auto-pick best matching option | C |
| 12 | Per-customer portion adjustment (custom-tailored plans) | C |
| 13 | Label printing page — individual labels, name-or-ID toggle | C |
| 14 | Drag-and-drop image upload in meal editor | C |

---

## 2. Detailed feature specs

### 2.1 Per-tenant link gating

**Goal:** when Khaled sends DietBox their demo URL, DietBox cannot see
Healthy Barn or any other tenant. No backend; this is a soft gate.

**Mechanics:**

- Every tenant config gains a `demoKey: string` field — a random opaque
  token (e.g. `k_a3f9b2c1`). Khaled generates one per tenant when sharing.
- All routes under `/[tenant]/...` are gated by a `<TenantGate>` component
  in the tenant layout:
  - If URL has `?demo=<demoKey>` matching the tenant's key, the gate stores
    `tenantUnlock:<tenant>:<key>` in `localStorage` and renders children.
  - On subsequent visits, the gate reads `localStorage` and continues to
    render (URL stays clean).
  - If no match: redirect to `/[tenant]` with a minimal "This demo link is
    expired. Contact your account manager." card.
- The `DemoSwitcher` floating button is removed from tenant routes
  entirely.
- A new private route `/demos?key=<superKey>` is Khaled's control panel —
  shows the demo switcher AND the list of all tenants with their current
  `demoKey` displayed and copy-link buttons for each.
- `superKey` is hardcoded in env (NEXT_PUBLIC_SUPER_KEY or similar). If
  the URL key doesn't match: `/demos` shows nothing.
- Tenants without a `demoKey` set (e.g. the `placeholder` template slot)
  remain ungated for development convenience.

**Tenant config addition:**

```ts
type Tenant = {
  // ...existing
  demoKey?: string
}
```

**Files affected:** `app/[tenant]/layout.tsx`, `app/demos/page.tsx`, new
`components/tenant-gate.tsx`, `lib/env.ts` (super key).

---

### 2.2 Pause cap (cumulative 90 days)

**Goal:** customer can pause repeatedly, but total paused days across the
subscription lifetime cannot exceed 90.

**Mechanics:**

- New customer field: `pausedDaysUsed: number` (mock seeded values).
- When customer hits "Pause", a confirmation dialog shows:
  - "You have **X days** of pause time remaining"
  - "Resume any time. Pause auto-ends at 90 cumulative days."
- If `pausedDaysUsed >= 90`, the "Pause plan" button is disabled with a
  tooltip: "Pause limit reached for this subscription."
- On resume, calculate elapsed paused days, add to `pausedDaysUsed`.
- For the prototype, this is in-memory state per session — refresh resets.

**UI surfaces:**

- `current-plan-section.tsx`: disable button + tooltip when capped.
- New "Pause history" line in customer detail page (Plan tab).

---

### 2.3 Cancellation deduction

**Goal:** cancelling mid-plan deducts a configurable % off the refundable
remainder. Customer sees the exact refund number before confirming.

**Mechanics:**

- New tenant policy field: `cancellationFeePercent: number` (default 10).
- Refund calc:
  - `daysElapsed = today - startDate` (clamped to package length)
  - `daysRemaining = packageDays - daysElapsed`
  - `refundableRemainder = (paidAmount / packageDays) * daysRemaining`
  - `refund = refundableRemainder * (1 - cancellationFeePercent / 100)`
  - `deduction = refundableRemainder - refund`
- Cancel dialog upgraded to show:
  - Used: X days of Y
  - Refundable remainder: AED Z
  - Cancellation fee (10%): AED -W
  - **Refund total: AED Q**
- "Cancel anyway" button now reads "Cancel and refund AED Q".

**Tenant config addition:**

```ts
type Tenant = {
  policy?: {
    cancellationFeePercent: number  // e.g. 10
    pauseCapDays: number             // e.g. 90
    swapLockHours: number            // e.g. 24
  }
}
```

(Group policy fields under `policy` for cleanliness — used in §2.6 too.)

---

### 2.4 Customer allergy profile + filtering

**Goal:** customer declares allergies; system-wide, any meal containing
those allergens is hidden or flagged.

**Mechanics:**

- Allergies live on `Customer.allergens: Allergen[]` (already exists).
- Asked at **checkout step 3** as a new card: "Any allergies?" — checkboxes
  for the 8 allergens already defined in `types.ts`.
- Editable from `/[tenant]/account` → new "Preferences" section.
- Filtering rules:
  - **Customer journey (step 2):** meals matching allergens are
    visually flagged with "contains X" pill, swap modal pushes
    non-allergenic alternatives to the top.
  - **Auto-pick from kitchen options (§2.6):** allergens excluded from
    candidate pool entirely.
  - **Portal meal plan:** non-allergic alternatives surfaced first when
    swapping.

**Edge case:** if every option for a (day, slot) is allergenic, surface
"No allergen-safe option — kitchen will customize" message and create a
flag in the kitchen prep view.

---

### 2.5 Customer per-meal notes

**Goal:** customer can add a short note to any meal on any delivery day.
Notes are not locked by the swap window — always editable.

**Mechanics:**

- New type `MealNote = { customerId, deliveryDate, mealEntryIndex, text, updatedAt }`.
- Storage: in-memory map keyed by `<customerId>:<deliveryDate>:<index>`.
- Note UI:
  - **Step 2 (order):** "Add note" link under each meal card →
    inline expandable textarea (200 char counter).
  - **Portal day-detail dialog:** same control inside the day modal.
- Char limit: 200, soft-block at 200, hard-block at 220 with shake feedback.
- Notes display in:
  - The meal swap modal ("Your note: ...")
  - The kitchen prep list (truncated with "see all" expansion)
  - The printed label (full text)

---

### 2.6 Lock window — per-tenant config

**Goal:** meal swaps lock N hours before delivery; configurable per tenant.

**Mechanics:**

- Lives in `tenant.policy.swapLockHours`, default `24`.
- `meal-plan-section.tsx` already has a `LOCK_WINDOW_DAYS` constant — refactor
  to read hours from tenant policy.
- UI text: "Meals lock 24 hours before delivery" (string built from config).
- Notes remain unlocked at all times (per §2.5).

---

### 2.7 Slot naming rule

**Goal:** computed labels based on position-in-day. No more hardcoded
"breakfast/lunch/dinner/snack" mapping when there are 4+ meals.

**Mechanics:**

- New helper `getSlotLabel(slotIndex: number, totalSlots: number): string`:
  - 1 meal/day → `["Lunch"]`
  - 2 meals/day → `["Breakfast", "Dinner"]`
  - 3 meals/day → `["Breakfast", "Lunch", "Dinner"]`
  - 4 meals/day → `["Breakfast", "Lunch", "Dinner", "Snack"]`
  - 5+ meals/day → `["Breakfast", "Lunch", "Dinner", "Snack", "Meal 5", "Meal 6", ...]`
- The `MealSlot` type stays as the storage key (`breakfast`, `lunch`, etc.)
  but display labels are derived. For `mealNumber >= 5`, slot value becomes
  `meal-N` and the display becomes `Meal N`.
- Replace the existing `SLOT_LABEL` constant with `getSlotLabel()` and
  refactor callsites (kitchen view, customer portal, order step 2,
  meal-detail dialog, day-detail dialog).

---

### 2.8 Ingredient + Supplier model

**Goal:** real ingredient pricing data so meal costs are real numbers.

**New types:**

```ts
type Supplier = {
  id: string
  name: string
  contact?: string
}

type Ingredient = {
  id: string
  name: string
  unit: "g" | "kg" | "ml" | "l" | "piece"
  pricePerUnit: number      // in tenant currency, per the unit above
  supplierId: string
  category?: "protein" | "carb" | "fat" | "veg" | "fruit" | "dairy" | "other"
}
```

**Tenant additions:**

```ts
type Tenant = {
  suppliers: Supplier[]
  ingredients: Ingredient[]
  // ...
}
```

**New screen:** `/[tenant]/dashboard/suppliers`

- Two-column layout: Suppliers list + Ingredients list.
- Owner can add/edit suppliers and ingredients.
- Filter ingredients by supplier or category.
- Mock data: seed DietBox with ~25 realistic UAE ingredient prices (chicken
  breast, basmati rice, olive oil, etc.).

---

### 2.9 Meal cost auto-calculated

**Goal:** every meal has a calculated COGS visible to the owner.

**Meal model change:**

```ts
type MealItem = {
  // ...existing fields
  // OLD: ingredients: string[]   (free-text strings)
  // NEW:
  ingredients: { ingredientId: string; grams: number }[]
  ingredientNotes?: string   // for free-text additions like "salt to taste"
}
```

**Cost calc:**

```ts
function mealCost(meal: MealItem, ingredients: Ingredient[]): number {
  return meal.ingredients.reduce((sum, line) => {
    const ing = ingredients.find(i => i.id === line.ingredientId)
    if (!ing) return sum
    // normalize line.grams against ing.unit
    const grams = line.grams
    const pricePerGram =
      ing.unit === "kg" ? ing.pricePerUnit / 1000 :
      ing.unit === "g"  ? ing.pricePerUnit :
      ing.unit === "ml" ? ing.pricePerUnit :  // treat 1ml ≈ 1g for liquid for demo
      ing.unit === "l"  ? ing.pricePerUnit / 1000 :
      ing.unit === "piece" ? ing.pricePerUnit / (line.grams || 1) :
      0
    return sum + grams * pricePerGram
  }, 0)
}
```

**UI surfaces (admin-only, per Round 4 choice):**

- Meal editor: live cost preview as ingredients are edited.
- Owner dashboard: new stat "Avg meal COGS this week".
- Customer detail page: per-meal cost on the plan tab.
- Kitchen view: cost shown next to each prepped meal.

**Customer never sees cost.**

---

### 2.10 Kitchen-defined options per (day, slot)

**Goal:** instead of one fixed meal per slot, the kitchen pre-defines a
set of options (1–N meals from the menu). The system picks one per customer
per delivery.

**Package model change:**

```ts
type Package = {
  // ...existing
  // OLD: planMenu: { day, slot, mealId }[]
  // NEW:
  planMenu: {
    day: number
    slot: MealSlot
    optionIds: string[]   // 1 to N meal IDs from menu
  }[]
}
```

A package with `optionIds: ["chicken-bowl"]` behaves exactly like
today's single-meal pattern. A package with multiple options enables
auto-pick variety.

**Admin UX:**

- Package editor gets a new "Plan calendar" view: grid of (day × slot)
  cells. Each cell has a chip stack of selected meal IDs + an "Add option"
  button to pick from the menu.
- Bulk action: "Replicate Day 1 across all days" for fast setup.

**Auto-pick logic (default customer, no custom macros):**

For each (customer, day, slot):
1. Filter `optionIds` to remove meals containing customer's allergens.
2. If remaining set is empty, flag "Kitchen needs to customize" for that
   customer/day.
3. Otherwise, pick deterministically: hash `(customerId, day, slot)` → index
   into the filtered set. Same customer always sees same pick (no random
   reshuffling each page load).

The pick is stored as `Customer.planAssignments: Record<dayIndex_slot, mealId>`
in mock state. Customer can still override via swap (subject to lock).

---

### 2.11 Macro calculator + custom macros + macro-aware picking

**Goal:** customer can optionally calculate their target macros and have
the system pick options that best match.

**Port from `fitness-plan-generator`:**

Copy `app/lib/macros.ts` into `apps/web/lib/macros.ts` with these
functions:

- `mifflinStJeor(client)` → BMR
- `tdee(client)` → BMR × activity multiplier
- `defaultMacros(client)` → goal-adjusted calories + protein/fat/carbs
- `sumMacros(list)` for totals

**Customer type addition:**

```ts
type Customer = {
  // ...existing
  macroProfile?: {
    age: number
    gender: "male" | "female"
    heightCm: number
    weightKg: number
    activity: "sedentary" | "light" | "moderate" | "active" | "very_active"
    goal: "cut" | "maintain" | "bulk"
    customTargets?: Macros  // if owner-edited away from defaults
  }
}
```

**Checkout flow change (step 3 or new 3.5):**

New optional card: "Want a custom macro plan?"
- Toggle off → flat checkout, no macro form.
- Toggle on → expandable form (age, gender, height, weight, activity, goal).
- Live preview of calculated targets (kcal/protein/carbs/fat).
- "Edit targets" → reveals 4 input fields for manual override.
- Stored on the new customer record at order completion.

**Auto-pick logic with custom macros:**

For each (customer, day, slot):
1. Filter `optionIds` by allergens (same as §2.10).
2. For each candidate, compute macro deviation from
   `customer.macroProfile.customTargets / mealsPerDay`.
3. Pick the meal with smallest L2 distance across (kcal, protein, carbs, fat),
   weighted toward kcal (50%) and protein (30%) since those matter most.
4. If multiple candidates tie within 5%, deterministic tiebreak via hash
   (same as §2.10).

**Macro footer upgrade:**

Footer now shows target vs current:
- `1850 / 2000 kcal` with a tiny progress bar
- `145g / 180g protein`
- Colour shifts to amber if >10% under, green if within 10%, red if >15% over.

---

### 2.12 Per-customer portion adjustment

**Goal:** for customers on custom-macro plans, the owner/kitchen can
adjust individual ingredient grams to dial in the macro target exactly.

**Storage:**

```ts
// On the auto-picked or swapped meal for that customer/day/slot:
type CustomerMealOverride = {
  customerId: string
  day: number
  slot: MealSlot
  mealId: string
  portionAdjustments?: Record<string /* ingredientId */, number /* grams */>
  note?: string
}
```

**UI (admin-only):**

Customer detail page → Plan tab → click a day → meal detail dialog gains
a new "Adjust portions" section (only visible if `macroProfile` set):
- List of ingredients in the picked meal with current grams.
- Inline number editor for each.
- Live recalc of macros + cost as you edit.
- "Save customization" persists.
- "Reset to default" reverts.

This is the "custom-tailored plan" feature owners specifically asked for.

---

### 2.13 Label printing page

**Goal:** new screen for printing kitchen labels — one label per
(customer, meal, delivery date), with name-or-ID toggle.

**Route:** `/[tenant]/kitchen/labels`

**UX:**

- Date picker (defaults to today).
- Two toggles: "Show customer name" vs "Show user ID" (per-tenant default,
  but per-customer override — customer can opt for ID-only in their portal).
- Grid of labels, each ~80mm × 50mm (standard sticker size), CSS print
  styles for clean output:
  - Customer name OR ID
  - Meal name
  - Slot label (Breakfast / Lunch / ...)
  - Allergen warnings (icons)
  - Customer's note (truncated)
  - Delivery date
  - Tenant logo
- "Print" button → `window.print()` with `@page` rules for sticker paper.

**Customer-facing setting:**

Portal Preferences → "On my labels, show: [Name] / [User ID]"
(toggle, default Name).

---

### 2.14 Drag-and-drop image upload

**Goal:** drag-drop an image into the meal editor; for the prototype,
store as a base64 data URL in localStorage (we have no backend).

**UX:**

- In the meal editor dialog (Admin Menu page), the image area becomes a
  drop zone:
  - Empty state: dashed border, "Drag image here or click to choose"
  - On dragover: highlighted state
  - On drop: read as data URL, set `meal.imageUrl = "data:image/..."`
  - "Replace" / "Remove" buttons when image is set
- File picker fallback via standard `<input type="file" accept="image/*">`.
- Size guard: warn if file > 2MB (data URLs balloon page size).

**Implementation:**

Use the FileReader API. No external deps needed. localStorage is already
used for `content-overrides.ts` per-tenant data — extend that to handle
image data URLs.

---

## 3. Aggregated tenant config additions

Pulling all V2 type changes together:

```ts
type Tenant = {
  // ...all existing fields

  demoKey?: string                      // §2.1

  policy?: {                            // §2.2, §2.3, §2.6
    pauseCapDays: number                // default 90
    cancellationFeePercent: number      // default 10
    swapLockHours: number               // default 24
  }

  suppliers: Supplier[]                 // §2.8
  ingredients: Ingredient[]             // §2.8
}

type Package = {
  // OLD planMenu replaced
  planMenu: {
    day: number
    slot: MealSlot
    optionIds: string[]                 // §2.10
  }[]
}

type MealItem = {
  // ingredients changed from string[] to structured
  ingredients: { ingredientId: string; grams: number }[]   // §2.9
  ingredientNotes?: string
}

type Customer = {
  pausedDaysUsed: number                // §2.2
  showLabelAs: "name" | "id"            // §2.13
  macroProfile?: {                      // §2.11
    age: number
    gender: "male" | "female"
    heightCm: number
    weightKg: number
    activity: Activity
    goal: Goal
    customTargets?: Macros
  }
  planAssignments?: Record<string, string>   // §2.10 / §2.12
  mealOverrides?: CustomerMealOverride[]     // §2.12
}
```

---

## 4. New screens/routes

| Route | Purpose | Phase |
|---|---|---|
| `/[tenant]/dashboard/suppliers` | Supplier + Ingredient manager | B |
| `/[tenant]/kitchen/labels` | Label printing | C |
| `/demos?key=<superKey>` | Khaled's private control panel | A |
| Component additions: `<TenantGate>`, `<MacroCalculator>`, `<PortionAdjuster>`, `<ImageDropZone>`, `<PlanCalendarEditor>` | — | A–C |

---

## 5. Build phases (concrete tasks)

### Phase A — Gating + small policy items (~3–5 days)

Ship-blocking for the next DietBox send.

- [ ] **A1.** Add `demoKey` field to `Tenant`, implement `<TenantGate>` in
      `app/[tenant]/layout.tsx` with localStorage caching.
- [ ] **A2.** Replace `<DemoSwitcher>` with key-gated `/demos?key=...`
      control panel. Add `NEXT_PUBLIC_SUPER_KEY` to env.
- [ ] **A3.** Add `tenant.policy` config object with defaults; refactor
      `LOCK_WINDOW_DAYS` to read from `policy.swapLockHours`.
- [ ] **A4.** Implement pause cap (cumulative days tracking + disabled
      button + tooltip).
- [ ] **A5.** Implement cancellation deduction calc + upgraded confirm
      dialog with refund breakdown.
- [ ] **A6.** Implement `getSlotLabel(index, total)` helper, refactor
      every callsite of `SLOT_LABEL`.
- [ ] **A7.** Add allergy section to checkout step 3 + portal preferences.
      Implement allergen flagging in step 2 and the swap modal.
- [ ] **A8.** Implement per-meal customer notes (200 chars) with
      storage + UI in step 2, portal day-detail, kitchen view, label.

**Phase A demo to DietBox:** they see gated link, real subscription
policies, allergy handling, notes — all the "operational seriousness" without
the architectural rework.

---

### Phase B — Ingredients, cost, options model (~5–7 days)

The data-model rework. Highest risk; sequence carefully.

- [ ] **B1.** Add `Supplier` + `Ingredient` types, seed DietBox + Healthy
      Barn with realistic UAE ingredient prices.
- [ ] **B2.** Build `/[tenant]/dashboard/suppliers` page.
- [ ] **B3.** Migrate `MealItem.ingredients` from `string[]` to
      `{ ingredientId, grams }[]`; update all seeded meals to new format.
- [ ] **B4.** Implement `mealCost()` calc; expose in meal editor, dashboard,
      kitchen view, customer detail.
- [ ] **B5.** Migrate `Package.planMenu` from `mealId` to `optionIds`;
      backfill seeded packages with single-option arrays.
- [ ] **B6.** Build the "Plan calendar" editor in the package edit dialog.
- [ ] **B7.** Implement deterministic auto-pick logic (allergens-filtered,
      hash-based selection); store `Customer.planAssignments`.

**Phase B demo:** DietBox sees real cost data on their meals, can see
their margin per package, and the kitchen-options-driven plan model is live
(even if all customers are still on single-option packages — the
infrastructure is ready).

---

### Phase C — Macros, custom plans, labels, image upload (~5–7 days)

The personalisation layer. Highest "wow" potential.

- [ ] **C1.** Port `macros.ts` from `fitness-plan-generator` into
      `apps/web/lib/macros.ts`.
- [ ] **C2.** Build `<MacroCalculator>` component (form + calculated
      targets + editable overrides).
- [ ] **C3.** Add "Custom macro plan?" toggle to checkout; persist to
      `Customer.macroProfile`.
- [ ] **C4.** Upgrade auto-pick logic to use macro distance when
      `macroProfile` is set.
- [ ] **C5.** Upgrade macro footer to show target/current with progress
      bar + colour states.
- [ ] **C6.** Build `<PortionAdjuster>` UI in customer detail → Plan tab →
      day-detail dialog. Persist `mealOverrides`.
- [ ] **C7.** Build `/[tenant]/kitchen/labels` page with print CSS.
      Add `showLabelAs` per-customer preference + portal toggle.
- [ ] **C8.** Build `<ImageDropZone>` for meal editor (drag-drop + click,
      data URL storage, 2MB warning).

**Phase C demo:** DietBox sees the full vision — customers can come in
with their own macro targets, the system auto-tailors meals, the kitchen
can manually adjust portions for VIP clients, and they can print proper
labels for delivery day. This is the "I'm sold" moment.

---

## 6. Out of scope (still)

Same constraints as the original SPEC.md. Reaffirming so we don't drift:

- **No backend.** Everything still client-side. localStorage is fine for
  per-customer demo state. No real auth, no real payments, no real
  multi-user data sync.
- **No real email/SMS.** Notifications stay as preview cards.
- **No POS / accounting / inventory integration.** Cost calc is local.
- **No real label printer driver.** We rely on `window.print()` + CSS.
- **No real cron-based subscription renewals.** Mock state.
- **No production-grade access control.** Demo gating is soft.

If a clinic owner or restaurant owner asks for any of these during a
pitch, the answer is "available in your full version, ~6–8 weeks
post-design-partner agreement."

---

## 7. Open questions / things we still need real data for

- DietBox's actual cancellation policy (we assumed 10%; confirm with the
  owner).
- DietBox's actual current ingredient suppliers and prices (Khaled to
  gather during next visit).
- DietBox's actual lock window expectation (24h reasonable, but they may
  prefer 48h for prep planning).
- Whether DietBox wants the macro feature visible to ALL customers or
  only to a "pro plan" tier.
- Whether label printing should be done from the kitchen view's existing
  rows OR purely from the new `/kitchen/labels` page.
- Brand color hex codes for Healthy Barn once Khaled eyeballs the logo.

---

## 8. Sequencing recommendation (operationally)

- **Today + tomorrow:** Phase A1–A2 (gating). Ship this WITHOUT the
  others if needed, so the next DietBox send is properly scoped.
- **This week:** Phase A3–A8.
- **Next week:** Phase B.
- **Week after:** Phase C.

Each phase end is a natural moment to send DietBox a fresh link and ask
for feedback. Don't wait for Phase C to share — momentum matters more than
completeness.
