"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LayoutDashboard, LogOut, Menu, X, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { Logo } from "./Logo";
import { Avatar } from "./ui";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); setMenu(false); }, [pathname]);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const logout = async () => {
    await authClient.signOut();
    clearToken();
    toast.success("You have been logged out.");
    router.push("/");
    router.refresh();
  };

  const user = session?.user;

  return (
    <header className="sticky top-0 z-50 border-b border-mist bg-linen/95 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href}
                className={cn("rounded-menu px-3.5 py-2 text-sm font-medium transition-colors", active ? "bg-pine-800 text-white" : "text-ink/80 hover:bg-mist")}>
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="skeleton h-9 w-24" />
          ) : user ? (
            <div className="relative" ref={ref}>
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-full border border-mist bg-white py-1 pl-1 pr-3 hover:border-pine-200" aria-haspopup="menu" aria-expanded={menu}>
                <Avatar src={user.image} name={user.name} size={32} />
                <span className="max-w-[110px] truncate text-sm font-medium">{user.name}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {menu && (
                <div className="card absolute right-0 mt-2 w-56 p-1.5 shadow-lg" role="menu">
                  <div className="border-b border-mist px-3 py-2">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-ink/60">{user.email}</p>
                  </div>
                  <Link href="/dashboard" className="mt-1 flex items-center gap-2 rounded-menu px-3 py-2 text-sm hover:bg-mist" role="menuitem"><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
                  <button onClick={logout} className="flex w-full items-center gap-2 rounded-menu px-3 py-2 text-sm text-chili-600 hover:bg-chili-100" role="menuitem"><LogOut className="h-4 w-4" /> Logout</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">Login</Link>
              <Link href="/register" className="btn-primary">Register</Link>
            </>
          )}
        </div>

        <button className="rounded p-2 hover:bg-mist md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-mist bg-linen md:hidden">
          <div className="container-x flex flex-col gap-1 py-3">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className={cn("rounded-menu px-3 py-2.5 text-sm font-medium", pathname === l.href ? "bg-pine-800 text-white" : "hover:bg-mist")}>{l.label}</Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-mist pt-3">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-1">
                    <Avatar src={user.image} name={user.name} size={36} />
                    <div className="min-w-0"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-ink/60">{user.email}</p></div>
                  </div>
                  <Link href="/dashboard" className="btn-primary">Dashboard</Link>
                  <button onClick={logout} className="btn-outline">Logout</button>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn-outline">Login</Link>
                  <Link href="/register" className="btn-primary">Register</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
