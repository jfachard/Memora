import { PageLoading } from "@/components/ui/memora-loader";
import { t } from "@/lib/i18n";

export default function SettingsLoading() {
  return <PageLoading label={t("auth.loadingAccount")} />;
}
