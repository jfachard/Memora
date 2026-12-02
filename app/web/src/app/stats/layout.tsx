import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";

export const metadata: Metadata = createPageMetadata({
  title: t("seo.statsTitle"),
  description: t("seo.statsDescription"),
  path: "/stats",
  noIndex: true,
});

export default function StatsLayout({ children }: { children: ReactNode }) {
  return children;
}
