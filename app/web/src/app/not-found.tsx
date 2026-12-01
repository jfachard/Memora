import Link from "next/link";
import { Home, LayoutDashboard } from "lucide-react";
import { MemoraLogo } from "@/components/auth/logo";
import { ROUTES } from "@/lib/routes";

export default function NotFound() {
  return (
    <>
      <header className="memora-app-bar">
        <MemoraLogo />
      </header>

      <main className="memora-page">
        <div className="memora-container">
          <section className="memora-not-found">
            <p className="memora-kicker memora-kicker-accent">Erreur 404</p>
            <p className="memora-not-found-code" aria-hidden="true">
              404
            </p>
            <h1 className="memora-display memora-display-lg">
              Cette page s&apos;est échappée.
            </h1>
            <p className="memora-text-muted memora-not-found-copy">
              Le lien est peut-être mort, ou la carte n&apos;existe plus.
              Reviens au calme, sur le dashboard ou l&apos;accueil.
            </p>
            <div className="memora-not-found-actions">
              <Link href={ROUTES.dashboard} className="memora-btn memora-btn-primary">
                <LayoutDashboard size={16} strokeWidth={1.75} aria-hidden />
                Dashboard
              </Link>
              <Link href={ROUTES.home} className="memora-btn memora-btn-secondary">
                <Home size={16} strokeWidth={1.75} aria-hidden />
                Accueil
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
