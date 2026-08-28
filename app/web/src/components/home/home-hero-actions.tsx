"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { isAuthenticated } from "@/lib/auth-storage";
import { ROUTES } from "@/lib/routes";

export function HomeHeroActions() {
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
  }, []);

  if (authed) {
    return (
      <div style={{ display: "flex", gap: "var(--memora-space-3)", flexWrap: "wrap" }}>
        <Link href={ROUTES.dashboard} className="memora-btn memora-btn-primary memora-btn-lg">
          Ouvrir le dashboard
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", gap: "var(--memora-space-3)", flexWrap: "wrap" }}>
      <Link href={ROUTES.register} className="memora-btn memora-btn-primary memora-btn-lg">
        Créer un compte
      </Link>
      <Link href={ROUTES.login} className="memora-btn memora-btn-secondary memora-btn-lg">
        Se connecter
      </Link>
    </div>
  );
}
