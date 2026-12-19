"use client";
import { Toaster } from "react-hot-toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster position="top-right" toastOptions={{ style: { borderRadius: 6, fontSize: 14 }, success: { iconTheme: { primary: "#1F6149", secondary: "#fff" } } }} />
    </>
  );
}
