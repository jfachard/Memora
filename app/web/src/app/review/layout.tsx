import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";

export const metadata: Metadata = createPageMetadata({
  title: t("seo.reviewTitle"),
  description: t("seo.reviewDescription"),
  path: "/review",
  noIndex: true,
});

export default function ReviewLayout({ children }: { children: ReactNode }) {
  return children;
}
