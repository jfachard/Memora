import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";

export const metadata: Metadata = createPageMetadata({
  title: t("seo.loginTitle"),
  description: t("seo.loginDescription"),
  path: "/auth/login",
});

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children;
}
