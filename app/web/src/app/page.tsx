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
          <section
            className="memora-surface-hero"
            style={{
              padding: "var(--memora-space-10) var(--memora-space-8)",
              marginBottom: "var(--memora-space-8)",
            }}
          >
            <p className="memora-kicker memora-kicker-accent">Flashcards intelligentes</p>
            <h1
              className="memora-display memora-display-xl"
              style={{ marginTop: "var(--memora-space-4)", maxWidth: "28rem" }}
            >
              Mémorise avec calme.
            </h1>
            <p
              className="memora-text-muted"
              style={{
                marginTop: "var(--memora-space-4)",
                fontSize: "var(--memora-text-lg)",
                maxWidth: "34rem",
                lineHeight: 1.6,
              }}
            >
              Memora t&apos;aide à retenir ce qui compte — decks, révisions quotidiennes
              et suivi de progression, sans bruit.
            </p>
            <div style={{ marginTop: "var(--memora-space-6)" }}>
              <HomeHeroActions />
            </div>
          </section>

          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "var(--memora-space-4)",
            }}
          >
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="memora-surface"
                  style={{ padding: "var(--memora-space-5) var(--memora-space-5)" }}
                >
                  <div className="memora-feature-icon" aria-hidden>
                    <Icon size={18} strokeWidth={1.75} />
                  </div>
                  <h2
                    className="memora-heading"
                    style={{
                      fontSize: "var(--memora-text-xl)",
                      marginBottom: "var(--memora-space-2)",
                      marginTop: "var(--memora-space-3)",
                    }}
                  >
                    {feature.title}
                  </h2>
                  <p className="memora-text-muted" style={{ lineHeight: 1.55 }}>
                    {feature.body}
                  </p>
                </article>
              );
            })}
          </section>

          <p
            className="memora-text-muted"
            style={{
              marginTop: "var(--memora-space-8)",
              textAlign: "center",
              fontSize: "var(--memora-text-sm)",
            }}
          >
            Déjà membre ?{" "}
            <Link href={ROUTES.login} className="memora-text-accent-ink" style={{ fontWeight: 600 }}>
              Connexion
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
