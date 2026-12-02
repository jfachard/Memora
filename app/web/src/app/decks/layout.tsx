import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";

export const metadata: Metadata = createPageMetadata({
  title: t("seo.deckTitle"),
  description: t("seo.deckDescription"),
  path: "/decks",
  noIndex: true,
});

export default function DecksLayout({ children }: { children: ReactNode }) {
  return children;
}
