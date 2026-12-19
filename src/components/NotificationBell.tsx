"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { AppNotification } from "@/lib/types";
import { fmtDate } from "@/lib/utils";

export function NotificationBell() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);
  const seen = useRef<Set<string> | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const list = await api<AppNotification[]>("/api/notifications", { auth: true });
      if (seen.current === null) seen.current = new Set(list.map((n) => n._id));
      else list.filter((n) => !seen.current!.has(n._id) && !n.read).forEach((n) => { seen.current!.add(n._id); toast(n.message, { icon: "🔔" }); });
      setItems(list);
    } catch { /* keep silent: bell is non-critical */ }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const unread = items.filter((n) => !n.read).length;
  const toggle = async () => {
    setOpen((o) => !o);
    if (!open && unread) {
      try { await api("/api/notifications/read", { method: "PATCH", auth: true }); setItems((l) => l.map((n) => ({ ...n, read: true }))); } catch { /* ignore */ }
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={toggle} className="relative rounded-full p-2 hover:bg-mist" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-chili-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="card absolute right-0 z-50 mt-2 max-h-96 w-80 overflow-y-auto shadow-xl">
          <p className="border-b border-mist px-4 py-3 text-sm font-bold">Notifications</p>
          {items.length === 0 ? <p className="p-4 text-sm text-ink/60">You’re all caught up.</p> : items.slice(0, 15).map((n) => (
            <Link key={n._id} href={n.link || "#"} className="block border-b border-mist px-4 py-3 text-sm last:border-0 hover:bg-pine-50" onClick={() => setOpen(false)}>
              <p>{n.message}</p><p className="mt-0.5 text-xs text-ink/50">{fmtDate(n.createdAt)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
