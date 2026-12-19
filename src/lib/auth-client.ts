"use client";
import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  plugins: [jwtClient()],
});

export type Role = "admin" | "manager" | "customer";

export function getRole(user: unknown): Role {
  const r = (user as { role?: string } | null | undefined)?.role;
  return r === "admin" || r === "manager" ? r : "customer";
}
