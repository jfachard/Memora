import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";

export const metadata: Metadata = createPageMetadata({
  title: t("seo.registerTitle"),
  description: t("seo.registerDescription"),
  path: "/auth/register",
});

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return children;
}
