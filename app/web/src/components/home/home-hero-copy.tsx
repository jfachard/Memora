"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HomeHeroActions } from "@/components/home/home-hero-actions";
import { t } from "@/lib/i18n";

export function HomeHeroCopy() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="memora-home-stage-copy"
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <p className="memora-home-brand">{t("home.brand")}</p>
      <h1 className="memora-display memora-home-stage-title">{t("home.title")}</h1>
      <p className="memora-text-muted memora-home-stage-copy-text">{t("home.copy")}</p>
      <div className="memora-home-hero-actions">
        <HomeHeroActions />
      </div>
    </motion.div>
  );
}
