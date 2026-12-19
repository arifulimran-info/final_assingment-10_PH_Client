"use client";
import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { ChatWidget } from "./ChatWidget";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDash = pathname.startsWith("/dashboard");
  if (isDash) return <>{children}</>;
  return (
    <>
      <Navbar />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
      <ChatWidget />
    </>
  );
}
