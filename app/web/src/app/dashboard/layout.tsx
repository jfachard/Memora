import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";

export const metadata: Metadata = createPageMetadata({
  title: t("seo.dashboardTitle"),
  description: t("seo.dashboardDescription"),
  path: "/dashboard",
  noIndex: true,
});

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return children;
}
