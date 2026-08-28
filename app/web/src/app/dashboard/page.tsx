"use client";

import Link from "next/link";
import { MemoraLogo } from "@/components/auth/logo";
import { RequireAuth } from "@/components/auth/require-auth";
import { ROUTES } from "@/lib/routes";

const stats = [
  { label: "À réviser aujourd'hui", value: "—" },
  { label: "Decks actifs", value: "—" },
  { label: "Streak", value: "—" },
];

function DashboardContent() {
  return (
    <>
      <header className="memora-app-bar">
        <MemoraLogo />
        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--memora-space-3)",
            marginLeft: "auto",
          }}
        >
          <Link href={ROUTES.home} className="memora-btn memora-btn-secondary">
            Accueil
          </Link>
        </nav>
      </header>

      <main className="memora-page">
        <div className="memora-container">
          <div style={{ marginBottom: "var(--memora-space-8)" }}>
            <p className="memora-kicker memora-kicker-accent">Dashboard</p>
            <h1
              className="memora-display memora-display-lg"
              style={{ marginTop: "var(--memora-space-2)" }}
            >
              Bon retour.
            </h1>
            <p className="memora-text-muted" style={{ marginTop: "var(--memora-space-2)" }}>
              Tes decks et ta session de révision arrivent ici.
            </p>
          </div>

          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "var(--memora-space-4)",
            }}
          >
            {stats.map((stat) => (
              <article
                key={stat.label}
                className="memora-surface"
                style={{ padding: "var(--memora-space-5)" }}
              >
                <p className="memora-kicker">{stat.label}</p>
                <p
                  className="memora-display"
                  style={{
                    marginTop: "var(--memora-space-3)",
                    fontSize: "var(--memora-text-3xl)",
                  }}
                >
                  {stat.value}
                </p>
              </article>
            ))}
          </section>

          <section
            className="memora-surface"
            style={{
              marginTop: "var(--memora-space-6)",
              padding: "var(--memora-space-6)",
              textAlign: "center",
            }}
          >
            <p className="memora-text-muted">
              Prochaine étape : lister les decks et lancer une session de révision.
            </p>
          </section>
        </div>
      </main>
    </>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
