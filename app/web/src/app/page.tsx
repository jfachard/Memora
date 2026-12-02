import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Flame, Library, Timer } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { HomeHeroActions } from "@/components/home/home-hero-actions";
import { ROUTES } from "@/lib/routes";

const features: {
  title: string;
  body: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Répétition espacée",
    body: "Révise au bon moment — pas trop tôt, pas trop tard.",
    icon: Timer,
  },
  {
    title: "Decks organisés",
    body: "Regroupe tes cartes par sujet et suis ta progression.",
    icon: Library,
  },
  {
    title: "Routine calme",
    body: "Une interface sobre pour tenir ta streak sans friction.",
    icon: Flame,
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="memora-page">
        <div className="memora-container">
          <section className="memora-surface-hero memora-home-hero">
            <p className="memora-kicker memora-kicker-accent">Flashcards intelligentes</p>
            <h1 className="memora-display memora-display-xl memora-home-hero-title">
              Mémorise avec calme.
            </h1>
            <p className="memora-text-muted memora-home-hero-copy">
              Memora t&apos;aide à retenir ce qui compte — decks, révisions quotidiennes
              et suivi de progression, sans bruit.
            </p>
            <div className="memora-home-hero-actions">
              <HomeHeroActions />
            </div>
          </section>

          <section className="memora-home-features">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="memora-surface memora-home-feature">
                  <div className="memora-feature-icon" aria-hidden>
                    <Icon size={18} strokeWidth={1.75} />
                  </div>
                  <h2 className="memora-heading memora-home-feature-title">
                    {feature.title}
                  </h2>
                  <p className="memora-text-muted memora-home-feature-body">
                    {feature.body}
                  </p>
                </article>
              );
            })}
          </section>

          <p className="memora-text-muted memora-home-footer">
            Déjà membre ?{" "}
            <Link href={ROUTES.login} className="memora-text-accent-ink">
              Connexion
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
