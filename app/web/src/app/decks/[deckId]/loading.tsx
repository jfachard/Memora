import { PageLoading } from "@/components/ui/memora-loader";
import { t } from "@/lib/i18n";

export default function DeckLoading() {
  return <PageLoading label={t("deck.opening")} />;
}
