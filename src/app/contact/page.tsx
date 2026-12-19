"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import toast from "react-hot-toast";
import { Field, Spinner } from "@/components/ui";

function ContactForm() {
  const partner = useSearchParams().get("type") === "partner";
  const [f, setF] = useState({ name: "", email: "", subject: partner ? "I want to become a catering partner" : "", message: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Enter a valid email address.";
    if (f.subject.trim().length < 3) er.subject = "Add a short subject.";
    if (f.message.trim().length < 10) er.message = "Write at least 10 characters.";
    setErrs(er);
    if (Object.keys(er).length) return;
    setSending(true);
    setTimeout(() => {
      setSending(false);
      toast.success("Message sent. We’ll reply within one business day.");
      setF({ name: "", email: "", subject: "", message: "" });
    }, 700);
  };

  return (
    <div className="container-x py-14">
      <h1 className="text-4xl font-extrabold text-pine-900">{partner ? "Become a catering partner" : "Contact us"}</h1>
      <p className="mt-2 max-w-xl text-ink/65">{partner ? "Tell us about your catering business. Our team will review it and set up your manager account." : "Questions about a booking or the platform? Send us a message."}</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={submit} className="card space-y-5 p-6" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Your name" error={errs.name}><input className="input" value={f.name} onChange={(e) => set("name", e.target.value)} /></Field>
            <Field label="Email" error={errs.email}><input type="email" className="input" value={f.email} onChange={(e) => set("email", e.target.value)} /></Field>
          </div>
          <Field label="Subject" error={errs.subject}><input className="input" value={f.subject} onChange={(e) => set("subject", e.target.value)} /></Field>
          <Field label="Message" error={errs.message}><textarea rows={6} className="input" value={f.message} onChange={(e) => set("message", e.target.value)} /></Field>
          <button className="btn-primary" disabled={sending}>{sending && <Spinner className="h-4 w-4" />} Send message</button>
        </form>
        <div className="card h-fit space-y-4 p-6 text-sm">
          <h2 className="text-lg font-bold text-pine-900">Reach us directly</h2>
          <p className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-turmeric-600" /> House 12, Road 5, Dhanmondi, Dhaka 1209</p>
          <p className="flex gap-3"><Phone className="h-5 w-5 shrink-0 text-turmeric-600" /> +880 1700-000000</p>
          <p className="flex gap-3"><Mail className="h-5 w-5 shrink-0 text-turmeric-600" /> hello@caterpro.com</p>
          <p className="border-t border-mist pt-4 text-ink/60">Open Saturday to Thursday, 9:00 AM – 6:00 PM.</p>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return <Suspense><ContactForm /></Suspense>;
}
