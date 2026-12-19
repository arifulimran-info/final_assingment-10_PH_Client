import Link from "next/link";
import { IMG } from "@/lib/utils";
import { Img } from "@/components/ui";

export const metadata = { title: "About Us" };

const FACTS = [
  ["One place, every caterer", "Compare packages, menus and prices without calling five different businesses."],
  ["Fixed price per person", "The total is guests × package price. No haggling, no hidden extras."],
  ["Pay after the service", "Confirmation is free. You pay only once your event has been served."],
];

export default function AboutPage() {
  return (
    <div className="container-x py-14">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-extrabold text-pine-900 sm:text-5xl">Catering should be the easiest part of your event.</h1>
          <p className="mt-5 leading-relaxed text-ink/70">
            Planning a wedding, office lunch or birthday usually means chasing several caterers for menus, prices and dates. CaterPro puts verified caterers, clear packages and a booking workflow in one place, so customers can plan with confidence and caterers can focus on cooking.
          </p>
          <Link href="/packages" className="btn-primary mt-6">Browse catering services</Link>
        </div>
        <Img src={IMG.about} alt="Catered event table" className="h-80 w-full rounded-menu lg:h-[26rem]" />
      </div>
      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {FACTS.map(([t, d]) => (
          <div key={t} className="card h-full p-6"><h2 className="text-lg font-bold text-pine-900">{t}</h2><p className="mt-2 text-sm leading-relaxed text-ink/65">{d}</p></div>
        ))}
      </div>
      <div className="mt-16 rounded-menu bg-pine-50 p-8">
        <h2 className="text-2xl font-bold text-pine-900">Who uses CaterPro</h2>
        <div className="mt-5 grid gap-6 text-sm leading-relaxed text-ink/70 md:grid-cols-3">
          <p><b className="text-pine-900">Customers</b> explore packages, request their event date and track progress from request to delivery.</p>
          <p><b className="text-pine-900">Catering managers</b> publish packages with full menus, accept requests and update each event’s stage.</p>
          <p><b className="text-pine-900">Admins</b> approve partners, maintain categories and monitor bookings and transactions.</p>
        </div>
      </div>
    </div>
  );
}
