"use client";
import Link from "next/link";
import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import toast from "react-hot-toast";
import { Logo, XIcon, FacebookIcon, InstagramIcon, LinkedinIcon } from "./Logo";

export function Footer() {
  const [email, setEmail] = useState("");
  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Enter a valid email address.");
    toast.success("Thanks! You are subscribed to CaterPro updates.");
    setEmail("");
  };
  return (
    <footer className="mt-24 bg-pine-900 text-pine-100">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-pine-200">
            CaterPro connects you with verified catering partners for weddings, corporate meetings, birthdays and every gathering in between.
          </p>
          <div className="mt-5 flex gap-3">
            {[{ I: FacebookIcon, l: "Facebook" }, { I: XIcon, l: "X" }, { I: InstagramIcon, l: "Instagram" }, { I: LinkedinIcon, l: "LinkedIn" }].map(({ I, l }) => (
              <a key={l} href="#" aria-label={l} className="rounded-full border border-pine-700 p-2 text-pine-100 transition-colors hover:bg-turmeric-500 hover:text-ink"><I className="h-4 w-4" /></a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-white">Quick links</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[["/", "Home"], ["/packages", "Catering Services"], ["/about", "About Us"], ["/contact", "Contact"], ["/login", "Login"], ["/register", "Register"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="text-pine-200 hover:text-turmeric-300">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-pine-200">
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> House 12, Road 5, Dhanmondi, Dhaka 1209</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" /> +880 1700-000000</li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0" /> hello@caterpro.com</li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-white">Newsletter</h3>
          <p className="mt-4 text-sm text-pine-200">Seasonal menus and partner offers, once a month.</p>
          <form onSubmit={subscribe} className="mt-3 flex gap-2">
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" aria-label="Email address"
              className="min-w-0 flex-1 rounded-menu border border-pine-700 bg-pine-800 px-3 py-2 text-sm text-white placeholder:text-pine-200/60 focus:border-turmeric-500 focus:outline-none" />
            <button className="btn-accent">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="border-t border-pine-800 py-5 text-center text-xs text-pine-200">
        © {new Date().getFullYear()} CaterPro. All rights reserved.
      </div>
    </footer>
  );
}
