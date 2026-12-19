"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3, BookOpen, CalendarCheck, CreditCard, FolderTree, Home, LayoutDashboard, LogOut, Menu, Package, ReceiptText, UserCog, Users, UtensilsCrossed, X, Store, ClipboardList, User,
} from "lucide-react";
import toast from "react-hot-toast";
import { authClient, getRole, type Role } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { Logo } from "./Logo";
import { Avatar, PageLoader, StatusBadge } from "./ui";
import { NotificationBell } from "./NotificationBell";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };

const NAV: Record<Role, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/packages", label: "Explore Packages", icon: UtensilsCrossed },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: ClipboardList },
    { href: "/dashboard/customer/profile", label: "Profile", icon: User },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/manager/packages", label: "My Packages", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: BookOpen },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: CalendarCheck },
    { href: "/dashboard/manager/payments", label: "Payments & Revenue", icon: CreditCard },
    { href: "/dashboard/manager/profile", label: "Business Profile", icon: Store },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/admin/managers", label: "Catering Managers", icon: UserCog },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/packages", label: "Packages", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: ReceiptText },
  ],
};

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const role = session ? getRole(session.user) : null;
  const section = pathname.split("/")[2] as Role | undefined;
  const isActive = (session?.user as { isActive?: boolean } | undefined)?.isActive !== false;

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (isPending) return; // wait for session restore so refresh never bounces to /login
    if (!session) { router.replace(`/login?redirect=${encodeURIComponent(pathname)}`); return; }
    if (!section) { router.replace(`/dashboard/${role}`); return; }
    if (section !== role) router.replace("/unauthorized");
  }, [isPending, session, section, role, pathname, router]);

  if (isPending || !session || !role || !section) return <PageLoader label="Checking your session…" />;
  if (section !== role) return <PageLoader />;
  if (!isActive) {
    return (
      <div className="container-x flex min-h-screen flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold text-pine-900">Your account is deactivated</h1>
        <p className="mt-2 max-w-md text-ink/60">Please contact the CaterPro admin to restore access.</p>
        <button className="btn-primary mt-5" onClick={async () => { await authClient.signOut(); clearToken(); router.push("/"); }}>Logout</button>
      </div>
    );
  }

  const logout = async () => {
    await authClient.signOut();
    clearToken();
    toast.success("You have been logged out.");
    router.push("/");
  };

  const user = session.user;
  const items = NAV[role];

  const sidebar = (
    <div className="flex h-full flex-col bg-pine-900 text-pine-100">
      <div className="flex h-16 items-center justify-between px-5"><Logo light /><button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button></div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard">
        {items.map((it) => {
          const active = pathname === it.href || (it.href.split("/").length > 3 && pathname.startsWith(it.href));
          return (
            <Link key={it.href} href={it.href} className={cn("flex items-center gap-3 rounded-menu px-3 py-2.5 text-sm font-medium transition-colors", active ? "bg-turmeric-500 text-ink" : "hover:bg-pine-800")}>
              <it.icon className="h-4 w-4" /> {it.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-pine-800 p-3">
        <Link href="/" className="flex items-center gap-3 rounded-menu px-3 py-2.5 text-sm hover:bg-pine-800"><Home className="h-4 w-4" /> Back to website</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-menu px-3 py-2.5 text-sm hover:bg-pine-800"><LogOut className="h-4 w-4" /> Logout</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-linen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>
      {open && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} /><div className="absolute inset-y-0 left-0 w-64">{sidebar}</div></div>}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-mist bg-white px-4 sm:px-6">
          <button className="rounded p-2 hover:bg-mist lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <p className="hidden text-sm text-ink/60 lg:block">Signed in as <StatusBadge status={role} /></p>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="flex items-center gap-2.5">
              <Avatar src={user.image} name={user.name} size={36} />
              <div className="hidden leading-tight sm:block"><p className="max-w-[140px] truncate text-sm font-semibold">{user.name}</p><p className="max-w-[140px] truncate text-xs text-ink/55">{user.email}</p></div>
            </div>
          </div>
        </header>
        <div className="w-full p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
