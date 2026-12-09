import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";

export const metadata: Metadata = createPageMetadata({
  title: t("seo.resetPasswordTitle"),
  description: t("seo.resetPasswordDescription"),
  path: "/auth/reset-password",
});

export default function ResetPasswordLayout({ children }: { children: ReactNode }) {
  return children;
}
