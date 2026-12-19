"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { api } from "@/lib/api";
import { Spinner } from "./ui";
import { cn } from "@/lib/utils";

interface Msg { role: "user" | "assistant"; content: string }

const SUGGESTIONS = [
  "Birthday party for 80 guests, budget 40,000 BDT",
  "How does payment work?",
  "Suggest a wedding menu",
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "assistant", content: "Hi! I’m CaterPro Assistant. Tell me your event type, guest count, budget and food preferences, and I’ll suggest packages from our platform." },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, loading, open]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const next: Msg[] = [...msgs, { role: "user", content }];
    setMsgs(next);
    setInput("");
    setLoading(true);
    try {
      const res = await api<{ reply: string }>("/api/chat", { method: "POST", body: { messages: next.slice(-10) } });
      setMsgs((m) => [...m, { role: "assistant", content: res.reply }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "assistant", content: e instanceof Error ? `Sorry, I couldn’t answer just now. ${e.message}` : "Sorry, I couldn’t answer just now. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && (
        <div className="card fixed bottom-24 right-4 z-[70] flex h-[32rem] max-h-[75vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden shadow-2xl sm:right-6" role="dialog" aria-label="CaterPro Assistant">
          <div className="flex items-center justify-between bg-pine-800 px-4 py-3 text-white">
            <div><p className="font-display font-bold">CaterPro Assistant</p><p className="text-xs text-pine-200">Package suggestions &amp; booking help</p></div>
            <button onClick={() => setOpen(false)} aria-label="Close chat"><X className="h-5 w-5" /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-linen p-4">
            {msgs.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[85%] whitespace-pre-wrap rounded-menu px-3.5 py-2.5 text-sm leading-relaxed", m.role === "user" ? "bg-pine-800 text-white" : "border border-mist bg-white")}>{m.content}</div>
              </div>
            ))}
            {loading && <div className="flex items-center gap-2 text-sm text-pine-700"><Spinner className="h-4 w-4" /> Thinking…</div>}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border border-pine-200 bg-white px-3 py-1.5 text-xs hover:bg-pine-50">{s}</button>)}
              </div>
            )}
            <div ref={endRef} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-mist bg-white p-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Describe your event…" className="input" aria-label="Message" maxLength={500} />
            <button className="btn-primary px-3" disabled={loading || !input.trim()} aria-label="Send"><Send className="h-4 w-4" /></button>
          </form>
        </div>
      )}
      <button onClick={() => setOpen((o) => !o)} aria-label="Open CaterPro Assistant"
        className="fixed bottom-5 right-4 z-[70] flex h-14 w-14 items-center justify-center rounded-full bg-turmeric-500 text-ink shadow-xl transition-colors hover:bg-turmeric-300 sm:right-6">
        {open ? <X /> : <MessageCircle />}
      </button>
    </>
  );
}
