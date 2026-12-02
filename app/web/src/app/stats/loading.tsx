import { PageLoading } from "@/components/ui/memora-loader";
import { t } from "@/lib/i18n";

export default function StatsLoading() {
  return <PageLoading label={t("stats.opening")} />;
}
