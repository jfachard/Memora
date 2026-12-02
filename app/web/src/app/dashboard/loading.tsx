import { PageLoading } from "@/components/ui/memora-loader";
import { t } from "@/lib/i18n";

export default function DashboardLoading() {
  return <PageLoading label={t("dashboard.opening")} />;
}
