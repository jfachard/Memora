import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";

export const metadata: Metadata = createPageMetadata({
  title: t("guide.title"),
  description: t("guide.lead"),
  path: "/guide",
  noIndex: true,
});

export default function GuideLayout({ children }: { children: ReactNode }) {
  return children;
}
