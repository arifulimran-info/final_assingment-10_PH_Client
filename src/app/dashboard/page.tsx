"use client";
import { PageLoader } from "@/components/ui";

// DashboardShell redirects "/dashboard" to the role-specific dashboard once the session is restored.
export default function DashboardIndex() {
  return <PageLoader label="Opening your dashboard…" />;
}
