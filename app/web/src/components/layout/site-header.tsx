import Link from "next/link";
import { MemoraLogo } from "@/components/auth/logo";
import { ROUTES } from "@/lib/routes";

type SiteHeaderProps = {
  showAuthLinks?: boolean;
};

export function SiteHeader({ showAuthLinks = true }: SiteHeaderProps) {
  return (
    <header className="memora-app-bar">
      <MemoraLogo />
      {showAuthLinks ? (
        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--memora-space-3)",
            marginLeft: "auto",
          }}
        >
          <Link href={ROUTES.login} className="memora-btn memora-btn-secondary">
            Connexion
          </Link>
          <Link href={ROUTES.register} className="memora-btn memora-btn-primary">
            Commencer
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
