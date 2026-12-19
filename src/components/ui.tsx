"use client";
import { useEffect, useState } from "react";
import { AlertTriangle, Inbox, Loader2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { cn, statusLabel } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-5 w-5 animate-spin", className)} aria-label="Loading" />;
}

export function PageLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-pine-700" role="status">
      <Spinner className="h-8 w-8" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} />;
}

export function CardSkeletons({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card overflow-hidden">
          <Skeleton className="h-48 rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="card space-y-3 p-4">
      {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <Inbox className="mb-3 h-10 w-10 text-pine-200" />
      <h3 className="text-lg font-semibold">{title}</h3>
      {text && <p className="mt-1 max-w-md text-sm text-ink/60">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card flex flex-col items-center border-chili-100 px-6 py-12 text-center" role="alert">
      <AlertTriangle className="mb-3 h-10 w-10 text-chili-500" />
      <h3 className="text-lg font-semibold">We couldn’t load this</h3>
      <p className="mt-1 max-w-md text-sm text-ink/60">{message}</p>
      {onRetry && <button onClick={onRetry} className="btn-outline mt-5">Try again</button>}
    </div>
  );
}

const BADGE: Record<string, string> = {
  pending: "bg-turmeric-100 text-turmeric-700",
  confirmed: "bg-pine-100 text-pine-700",
  preparation: "bg-sky-100 text-sky-800",
  in_progress: "bg-indigo-100 text-indigo-800",
  completed: "bg-pine-800 text-white",
  rejected: "bg-chili-100 text-chili-600",
  cancelled: "bg-gray-200 text-gray-700",
  unpaid: "bg-gray-100 text-gray-700",
  paid: "bg-pine-100 text-pine-700",
  failed: "bg-chili-100 text-chili-600",
  refunded: "bg-purple-100 text-purple-800",
  published: "bg-pine-100 text-pine-700",
  hidden: "bg-gray-200 text-gray-700",
  active: "bg-pine-100 text-pine-700",
  inactive: "bg-chili-100 text-chili-600",
  admin: "bg-purple-100 text-purple-800",
  manager: "bg-turmeric-100 text-turmeric-700",
  customer: "bg-sky-100 text-sky-800",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={cn("badge", BADGE[status] || "bg-gray-100 text-gray-700")}>{statusLabel(status)}</span>;
}

export function Img({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={cn("flex items-center justify-center bg-pine-100 font-display text-3xl text-pine-500", className)} aria-label={alt}>
        {alt.charAt(0).toUpperCase() || "C"}
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={cn("object-cover", className)} />;
}

export function Avatar({ src, name, size = 36 }: { src?: string | null; name?: string; size?: number }) {
  return (
    <div style={{ width: size, height: size }} className="shrink-0 overflow-hidden rounded-full">
      <Img src={src || undefined} alt={name || "User"} className="h-full w-full text-base" />
    </div>
  );
}

export function SectionHeading({ title, text, center }: { title: string; text?: string; center?: boolean }) {
  return (
    <div className={cn("mb-10 max-w-2xl", center && "mx-auto text-center")}>
      <h2 className="text-3xl font-bold text-pine-900 sm:text-4xl">{title}</h2>
      {text && <p className="mt-3 text-base leading-relaxed text-ink/70">{text}</p>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-ink/50 p-4 sm:p-8" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cn("card my-auto w-full", wide ? "max-w-4xl" : "max-w-lg")}>
        <div className="flex items-center justify-between border-b border-mist px-5 py-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded p-1 hover:bg-mist"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", danger, loading, onConfirm, onClose }: {
  open: boolean; title: string; message: string; confirmLabel?: string; danger?: boolean; loading?: boolean; onConfirm: () => void; onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-ink/70">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn-ghost" onClick={onClose} disabled={loading}>Keep it</button>
        <button className={danger ? "btn-danger" : "btn-primary"} onClick={onConfirm} disabled={loading}>
          {loading && <Spinner className="h-4 w-4" />} {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);
  return (
    <nav className="mt-10 flex items-center justify-center gap-1" aria-label="Pagination">
      <button className="btn-ghost btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center">
          {i > 0 && pages[i - 1] !== p - 1 && <span className="px-1 text-ink/40">…</span>}
          <button onClick={() => onChange(p)} aria-current={p === page ? "page" : undefined}
            className={cn("h-9 min-w-9 rounded-menu px-3 text-sm font-semibold", p === page ? "bg-pine-800 text-white" : "hover:bg-mist")}>{p}</button>
        </span>
      ))}
      <button className="btn-ghost btn-sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
    </nav>
  );
}

export function StatCard({ label, value, icon, hint }: { label: string; value: React.ReactNode; icon?: React.ReactNode; hint?: string }) {
  return (
    <div className="card flex items-start justify-between gap-3 p-5">
      <div>
        <p className="text-sm text-ink/60">{label}</p>
        <p className="mt-1 font-display text-2xl font-bold text-pine-900">{value}</p>
        {hint && <p className="mt-1 text-xs text-ink/50">{hint}</p>}
      </div>
      {icon && <div className="rounded-menu bg-pine-50 p-2.5 text-pine-700">{icon}</div>}
    </div>
  );
}

export function PageHeader({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-pine-900 sm:text-3xl">{title}</h1>
        {text && <p className="mt-1 text-sm text-ink/60">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
