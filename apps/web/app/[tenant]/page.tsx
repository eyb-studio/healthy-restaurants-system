import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, ChefHat, Salad, Star, Truck } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cardVariants } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

import { PanelToggle } from "@/components/panel-toggle"
import { formatPrice } from "@/lib/format"
import { getTenant } from "@/lib/tenants/registry"
import type { MealItem, Tenant } from "@/lib/tenants/types"

export default async function TenantLandingPage({
  params,
}: {
  params: Promise<{ tenant: string }>
}) {
  const { tenant: slug } = await params
  const tenant = getTenant(slug)
  if (!tenant) notFound()

  const minPrice = [...tenant.packages].sort(
    (a, b) => a.priceSubscription - b.priceSubscription
  )[0]?.priceSubscription
  const zoneNames = tenant.delivery.zones?.map((z) => z.name).join(" — ")

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <TopNav tenant={tenant} />

      <Hero tenant={tenant} minPrice={minPrice} />

      {zoneNames ? (
        <BrandStripe>
          <span>Weight loss plans</span>
          <Dot />
          <span>Daily delivery</span>
          <Dot />
          <span>{zoneNames}</span>
        </BrandStripe>
      ) : null}

      <HowItWorks tenant={tenant} />

      {tenant.menu.length > 0 ? (
        <SampleMeals tenant={tenant} meals={tenant.menu} />
      ) : null}

      {tenant.reviews && tenant.reviews.items.length > 0 ? (
        <Reviews tenant={tenant} />
      ) : null}

      <Footer tenant={tenant} />
    </div>
  )
}

function TopNav({ tenant }: { tenant: Tenant }) {
  return (
    <header className="border-border/60 sticky top-0 z-30 flex items-center justify-between border-b px-6 py-3 backdrop-blur-md md:px-10">
      <Link
        href={`/${tenant.id}`}
        className="flex items-center gap-2.5"
        aria-label={tenant.brand.name}
      >
        {tenant.brand.logoUrl ? (
          <span className="relative size-8 overflow-hidden rounded-full">
            <Image
              src={tenant.brand.logoUrl}
              alt=""
              fill
              sizes="32px"
              className="object-cover"
              priority
            />
          </span>
        ) : (
          <span
            aria-hidden
            className="size-8 rounded-full"
            style={{ background: tenant.brand.accentColor }}
          />
        )}
        <span className="text-base font-semibold tracking-tight">
          {tenant.brand.name}
        </span>
      </Link>

      <div className="flex items-center gap-3">
        <PanelToggle />
        <Button asChild size="sm">
          <Link href={`/${tenant.id}/order`}>
            Order now
            <ArrowRight className="size-3.5" data-icon="inline-end" />
          </Link>
        </Button>
      </div>
    </header>
  )
}

function Hero({
  tenant,
  minPrice,
}: {
  tenant: Tenant
  minPrice: number | undefined
}) {
  return (
    <section className="mx-auto grid w-full max-w-6xl gap-10 px-6 pt-12 pb-16 md:grid-cols-[1.3fr_1fr] md:gap-16 md:px-10 md:pt-20 md:pb-24">
      <div className="flex flex-col justify-center gap-6">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
          Fresh · Healthy · UAE
        </p>
        <h1 className="text-5xl leading-[0.95] font-semibold tracking-tight md:text-7xl">
          {tenant.brand.name}
        </h1>
        <p className="text-muted-foreground max-w-md text-lg md:text-xl">
          {tenant.brand.tagline}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <Button asChild size="lg">
            <Link href={`/${tenant.id}/order`}>
              Start your week
              <ArrowRight className="size-4" data-icon="inline-end" />
            </Link>
          </Button>
          {minPrice ? (
            <span className="text-muted-foreground text-sm">
              From{" "}
              <span className="text-foreground font-medium">
                {formatPrice(minPrice, tenant)}
              </span>{" "}
              · 20 days
            </span>
          ) : null}
        </div>
      </div>

      <div className="relative aspect-[1.1/1] w-full overflow-hidden rounded-3xl">
        {tenant.brand.heroImageUrl ? (
          <Image
            src={tenant.brand.heroImageUrl}
            alt={`${tenant.brand.name} hero meal`}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
            priority
          />
        ) : (
          <div
            className="size-full"
            style={{ background: tenant.brand.accentColor }}
          />
        )}
      </div>
    </section>
  )
}

function BrandStripe({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex w-full justify-center px-6 py-2 text-xs font-semibold tracking-[0.18em] uppercase"
      style={{
        background: "var(--brand-secondary, var(--brand-accent))",
        color: "#0F0F0F",
      }}
    >
      <div className="flex flex-wrap items-center justify-center gap-3 text-center">
        {children}
      </div>
    </div>
  )
}

function Dot() {
  return (
    <span aria-hidden className="size-1 rounded-full bg-current opacity-60" />
  )
}

function SectionCta({
  tenant,
  label,
}: {
  tenant: Tenant
  label: string
}) {
  return (
    <div className="flex justify-center pt-10 md:pt-12">
      <Button asChild size="lg">
        <Link href={`/${tenant.id}/order`}>
          {label}
          <ArrowRight className="size-4" data-icon="inline-end" />
        </Link>
      </Button>
    </div>
  )
}

function HowItWorks({ tenant }: { tenant: Tenant }) {
  const steps = [
    {
      icon: Salad,
      title: "Pick a package",
      body: "Choose how many meals a day and how many days. Subscribe & save.",
    },
    {
      icon: ChefHat,
      title: "Review your meals",
      body: "Swap meals to match your taste. We honor your allergens.",
    },
    {
      icon: Truck,
      title: "Get delivered",
      body: "Fresh-cooked meals to your door, every evening 7–9pm.",
    },
  ]

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-16 md:px-10 md:py-24">
      <div className="flex flex-col gap-2 pb-10">
        <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
          How it works
        </p>
        <h2 className="max-w-xl text-3xl font-medium tracking-tight md:text-4xl">
          Three steps. Under sixty seconds.
        </h2>
      </div>

      <ol className="grid gap-10 pb-3 md:grid-cols-3 md:gap-6">
        {steps.map((step, i) => {
          const Icon = step.icon
          return (
            <li
              key={step.title}
              className={cn(cardVariants({ variant: "elevated" }), "flex flex-col gap-4 p-6")}
            >
              <div className="flex items-center justify-between">
                <span className="bg-muted text-muted-foreground inline-flex size-9 items-center justify-center rounded-full">
                  <Icon className="size-4" />
                </span>
                <span className="text-muted-foreground font-mono text-xs">
                  0{i + 1}
                </span>
              </div>
              <h3 className="text-lg font-medium tracking-tight">
                {step.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {step.body}
              </p>
            </li>
          )
        })}
      </ol>

      <SectionCta tenant={tenant} label="Start your week" />
    </section>
  )
}

function SampleMeals({ tenant, meals }: { tenant: Tenant; meals: MealItem[] }) {
  const mobileMeals = meals.slice(0, 4)
  const trackMeals = [...meals, ...meals]

  return (
    <section className="bg-muted/30 border-border/60 border-y py-16 md:py-24">
      <div className="mx-auto w-full max-w-6xl px-6 pb-10 md:px-10">
        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
            On the menu
          </p>
          <h2 className="text-3xl font-medium tracking-tight md:text-4xl">
            A taste of this week.
          </h2>
        </div>
      </div>

      <ul className="mx-auto grid w-full max-w-6xl gap-4 px-6 sm:grid-cols-2 md:hidden">
        {mobileMeals.map((meal) => (
          <li key={meal.id}>
            <MealCard meal={meal} />
          </li>
        ))}
      </ul>

      <div className="hidden overflow-hidden pb-6 md:block">
        <ul
          className="flex w-max gap-4"
          style={{ animation: "meal-marquee 80s linear infinite" }}
        >
          {trackMeals.map((meal, i) => (
            <li key={`${meal.id}-${i}`} className="w-72 shrink-0">
              <MealCard meal={meal} />
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
        <SectionCta tenant={tenant} label="Plan my meals" />
      </div>

      <style>{`
        @keyframes meal-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  )
}

function MealCard({ meal }: { meal: MealItem }) {
  return (
    <div className={cn(cardVariants({ variant: "interactive" }), "group flex h-full flex-col overflow-hidden")}>
      <div className="bg-muted relative aspect-[4/5] w-full">
        <Image
          src={meal.imageUrl}
          alt={meal.name}
          fill
          sizes="(min-width: 768px) 18rem, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col gap-1 p-4">
        <p className="text-sm font-medium tracking-tight">{meal.name}</p>
        <p className="text-muted-foreground text-xs">
          {meal.kcal} kcal · {meal.protein}g protein
        </p>
      </div>
    </div>
  )
}

function Reviews({ tenant }: { tenant: Tenant }) {
  const reviews = tenant.reviews
  if (!reviews) return null

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-16 md:px-10 md:py-24">
      <div className="flex flex-col items-start gap-3 pb-10 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground text-xs font-medium tracking-[0.2em] uppercase">
            What people say
          </p>
          <h2 className="max-w-xl text-3xl font-medium tracking-tight md:text-4xl">
            Loved across the UAE.
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <Stars rating={reviews.rating} />
          <div className="flex flex-col">
            <span className="text-foreground text-base font-semibold tracking-tight tabular-nums">
              {reviews.rating.toFixed(1)}
              <span className="text-muted-foreground ml-1 text-xs font-normal">
                / 5
              </span>
            </span>
            <span className="text-muted-foreground text-xs">
              {reviews.count} {reviews.source ?? ""} reviews
            </span>
          </div>
        </div>
      </div>

      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reviews.items.map((review) => (
          <li
            key={review.name}
            className={cn(
              cardVariants({ variant: "default" }),
              "flex flex-col gap-3 p-5"
            )}
          >
            <Stars rating={review.rating} small />
            <p className="text-sm leading-relaxed">"{review.body}"</p>
            <div className="border-border/60 mt-auto flex items-center justify-between border-t pt-3 text-xs">
              <span className="text-foreground font-medium">
                {review.name}
              </span>
              <span className="text-muted-foreground">{review.timeAgo}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Stars({ rating, small }: { rating: number; small?: boolean }) {
  const size = small ? "size-3" : "size-4"
  const full = Math.round(rating)
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            size,
            i < full
              ? "fill-[#FBBF24] stroke-[#FBBF24]"
              : "stroke-muted-foreground/40 fill-transparent"
          )}
        />
      ))}
    </div>
  )
}

function Footer({ tenant }: { tenant: Tenant }) {
  return (
    <footer className="border-border/60 mt-auto border-t">
      <div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 py-8 text-xs md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-foreground font-medium">
            {tenant.brand.name}
          </span>
          {tenant.contact?.address ? (
            <span>{tenant.contact.address}</span>
          ) : null}
          {tenant.contact?.phone ? <span>{tenant.contact.phone}</span> : null}
          {tenant.contact?.instagram ? (
            <span>{tenant.contact.instagram}</span>
          ) : null}
        </div>
        <span>© {new Date().getFullYear()}</span>
      </div>
    </footer>
  )
}

