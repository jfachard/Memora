"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { t } from "@/lib/i18n";

export function HomeHeroVisual() {
  const reduceMotion = useReducedMotion();
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      setFlipped((prev) => !prev);
    }, 3800);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  return (
    <div className="memora-home-visual" aria-hidden={false}>
      <motion.div
        className="memora-home-visual-stack"
        animate={
          reduceMotion
            ? undefined
            : { y: [0, -8, 0], rotate: [0, -0.6, 0] }
        }
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="memora-home-visual-ghost memora-home-visual-ghost-a" />
        <span className="memora-home-visual-ghost memora-home-visual-ghost-b" />

        <button
          type="button"
          className="memora-home-demo-card"
          onClick={() => setFlipped((prev) => !prev)}
          aria-label={t("home.demoHint")}
        >
          <motion.div
            className="memora-home-demo-inner"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="memora-home-demo-face memora-home-demo-front">
              <p className="memora-kicker memora-kicker-accent">{t("home.demoFrontKicker")}</p>
              <p className="memora-home-demo-copy">{t("home.demoFront")}</p>
              <p className="memora-home-demo-hint">{t("home.demoHint")}</p>
            </div>
            <div className="memora-home-demo-face memora-home-demo-back">
              <p className="memora-home-demo-back-kicker">{t("home.demoBackKicker")}</p>
              <p className="memora-home-demo-copy">{t("home.demoBack")}</p>
            </div>
          </motion.div>
        </button>
      </motion.div>
    </div>
  );
}
