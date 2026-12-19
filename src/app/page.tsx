"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { BadgeCheck, CalendarCheck, ClipboardList, CreditCard, PartyPopper, ReceiptText, Search, Star, Layers, Sparkles } from "lucide-react";
import { useFetch } from "@/lib/api";
import { IMG, bdt } from "@/lib/utils";
import type { Category, CateringPackage, Review } from "@/lib/types";
import { CardSkeletons, EmptyState, ErrorState, Img, SectionHeading } from "@/components/ui";
import { PackageCard } from "@/components/PackageCard";
import { Reveal } from "@/components/Reveal";

const FALLBACK_CATEGORIES: Pick<Category, "_id" | "name" | "description" | "image">[] = [
  { _id: "w", name: "Wedding Catering", description: "Multi-course feasts for the biggest day.", image: IMG.wedding },
  { _id: "c", name: "Corporate Catering", description: "Reliable meals for meetings and conferences.", image: IMG.corporate },
  { _id: "b", name: "Birthday Party Catering", description: "Fun menus for every age group.", image: IMG.birthday },
  { _id: "o", name: "Outdoor Event Catering", description: "Grills, buffets and live stations outdoors.", image: IMG.outdoor },
  { _id: "f", name: "Family Gathering Catering", description: "Home-style dishes for the whole family.", image: IMG.family },
];

const STEPS = [
  { icon: Search, title: "Explore packages", text: "Compare fixed per-person prices and see every dish included." },
  { icon: ClipboardList, title: "Submit your event details", text: "Share the date, venue and guest count. The total is calculated for you." },
  { icon: CalendarCheck, title: "Get confirmed", text: "The caterer reviews your request. Confirmation needs no payment." },
  { icon: PartyPopper, title: "Enjoy, then pay", text: "Pay the full amount only after the catering is delivered." },
];

const WHY = [
  { icon: BadgeCheck, title: "Verified catering partners", text: "Every manager account is approved by our admin team." },
  { icon: Layers, title: "Flexible catering packages", text: "Packages for weddings, offices, birthdays and outdoor events." },
  { icon: ReceiptText, title: "Transparent pricing", text: "One fixed price per person. No negotiation, no surprises." },
  { icon: ClipboardList, title: "Easy booking management", text: "Track every request and event stage from your dashboard." },
  { icon: CreditCard, title: "Secure online payments", text: "Pay once, after service, through a verified payment gateway." },
];

export default function HomePage() {
  const featured = useFetch<CateringPackage[]>("/api/packages/featured");
  const cats = useFetch<Category[]>("/api/categories");
  const reviews = useFetch<Review[]>("/api/testimonials");
  const categories = cats.data && cats.data.length ? cats.data : FALLBACK_CATEGORIES;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-pine-900 text-white">
        <div className="container-x grid items-center gap-10 py-16 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">Book the food. We’ll bring the occasion together.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-pine-100">
              CaterPro lists verified caterers with fixed per-person packages, so you can compare menus, request your date and pay only after the event is served.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/packages" className="btn-accent px-6 py-3 text-base">Explore Catering Services</Link>
              <Link href="/contact?type=partner" className="btn border border-pine-200 px-6 py-3 text-base text-white hover:bg-pine-800">Become a Catering Partner</Link>
            </div>
          </motion.div>
          <motion.div className="relative" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }}>
            <div className="grid grid-cols-5 grid-rows-2 gap-3">
              <Img src={IMG.hero} alt="Buffet spread" className="col-span-3 row-span-2 h-[22rem] w-full rounded-menu sm:h-[26rem]" />
              <Img src={IMG.hero2} alt="Plated dish" className="col-span-2 h-[10.5rem] w-full rounded-menu sm:h-[12.5rem]" />
              <Img src={IMG.hero3} alt="Wedding table" className="col-span-2 h-[10.5rem] w-full rounded-menu sm:h-[12.5rem]" />
            </div>
            <div className="absolute -bottom-6 left-3 right-3 rounded-menu bg-linen p-4 text-ink shadow-xl sm:left-auto sm:right-4 sm:w-72">
              <p className="font-display text-base font-bold text-pine-900">Wedding Feast Package</p>
              <div className="leader mt-2 text-sm"><span className="text-ink/60">Per person</span><span className="font-bold">{bdt(850)}</span></div>
              <div className="leader mt-1 text-sm"><span className="text-ink/60">100 guests</span><span className="font-bold">{bdt(85000)}</span></div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured */}
      <section className="container-x pt-24">
        <SectionHeading title="Featured catering packages" text="Hand-picked packages from our verified partners. Each shows its fixed price and the full menu." />
        {featured.loading ? <CardSkeletons count={3} /> : featured.error ? <ErrorState message={featured.error} onRetry={featured.reload} /> :
          !featured.data?.length ? <EmptyState title="No packages yet" text="Catering partners are still adding their packages. Check back soon." /> : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.data.slice(0, 6).map((p, i) => <Reveal key={p._id} delay={i * 0.05} className="h-full"><PackageCard pkg={p} /></Reveal>)}
            </div>
          )}
        <div className="mt-10 text-center"><Link href="/packages" className="btn-outline px-6">View all catering packages</Link></div>
      </section>

      {/* How it works */}
      <section className="mt-24 bg-pine-50 py-20">
        <div className="container-x">
          <SectionHeading center title="How CaterPro works" text="From first look to final plate in four steps." />
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.08}>
                <li className="card h-full p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-pine-800 text-turmeric-300"><s.icon className="h-6 w-6" /></div>
                  <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{s.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Categories */}
      <section className="container-x pt-24">
        <SectionHeading title="Popular catering categories" text="Start from the kind of event you’re planning." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {categories.slice(0, 5).map((c) => (
            <Link key={c._id} href={`/packages?category=${encodeURIComponent(c.name)}`} className="card group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
              <div className="h-36 w-full shrink-0 overflow-hidden"><Img src={c.image} alt={c.name} className="h-full w-full transition-transform duration-300 group-hover:scale-105" /></div>
              <div className="flex-1 p-4">
                <h3 className="text-base font-bold text-pine-900">{c.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-ink/60">{c.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why choose */}
      <section className="container-x pt-24">
        <SectionHeading title="Why choose CaterPro?" />
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {WHY.map((w) => (
            <div key={w.title} className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-menu bg-turmeric-100 text-turmeric-700"><w.icon className="h-5 w-5" /></div>
              <div><h3 className="font-bold text-pine-900">{w.title}</h3><p className="mt-1 text-sm leading-relaxed text-ink/65">{w.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials (only if available) */}
      {reviews.data && reviews.data.length > 0 && (
        <section className="container-x pt-24">
          <SectionHeading title="What customers say" />
          <div className="grid gap-6 md:grid-cols-3">
            {reviews.data.slice(0, 3).map((r) => (
              <figure key={r._id} className="card flex h-full flex-col p-6">
                <div className="flex gap-0.5 text-turmeric-500">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-current" : "opacity-25"}`} />)}</div>
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink/75">“{r.comment}”</blockquote>
                <figcaption className="mt-4 flex items-center gap-3 border-t border-mist pt-4">
                  <div className="h-9 w-9 overflow-hidden rounded-full"><Img src={r.customerImage} alt={r.customerName} className="h-full w-full text-base" /></div>
                  <div><p className="text-sm font-semibold">{r.customerName}</p>{r.packageName && <p className="text-xs text-ink/55">{r.packageName}</p>}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Partner CTA */}
      <section className="container-x pt-24">
        <div className="relative overflow-hidden rounded-menu bg-pine-800">
          <Img src={IMG.partner} alt="" className="absolute inset-0 h-full w-full opacity-25" />
          <div className="relative flex flex-col items-start gap-5 p-8 sm:p-14 lg:max-w-2xl">
            <Sparkles className="h-8 w-8 text-turmeric-500" />
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Run a catering business? Fill your calendar with CaterPro.</h2>
            <p className="text-pine-100">List fixed-price packages, manage requests and events from one dashboard, and get paid after every successful event.</p>
            <Link href="/contact?type=partner" className="btn-accent px-6 py-3">Become a Catering Partner</Link>
          </div>
        </div>
      </section>
    </>
  );
}
