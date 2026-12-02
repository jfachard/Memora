import { PageLoading } from "@/components/ui/memora-loader";
import { t } from "@/lib/i18n";

export default function ReviewLoading() {
  return <PageLoading label={t("review.opening")} />;
}
