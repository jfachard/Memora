import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";

export const metadata: Metadata = createPageMetadata({
  title: t("seo.forgotPasswordTitle"),
  description: t("seo.forgotPasswordDescription"),
  path: "/auth/forgot-password",
});

export default function ForgotPasswordLayout({ children }: { children: ReactNode }) {
  return children;
}
