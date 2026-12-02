"use client";

import { motion } from "framer-motion";
import { CardContentPreview } from "@/components/deck/card-content-preview";
import type { ReviewCard } from "@/lib/types";

type FlashcardProps = {
  card: ReviewCard;
  flipped: boolean;
  onFlip: () => void;
};

export function Flashcard({ card, flipped, onFlip }: FlashcardProps) {
  return (
    <button
      type="button"
      className={`memora-flashcard${flipped ? " memora-flashcard-flipped" : ""}`}
      onClick={onFlip}
      aria-label={flipped ? "Carte verso — recliquer pour le recto" : "Afficher le verso"}
    >
      <motion.div
        className="memora-flashcard-inner"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
        style={{ transformStyle: "preserve-3d" }}
      >
        <div className="memora-flashcard-face memora-flashcard-front">
          <p className="memora-kicker memora-kicker-accent">Recto</p>
          <div className="memora-flashcard-body">
            <CardContentPreview
              text={card.front_text}
              imageUrl={card.front_image_url}
              emptyLabel="Recto vide"
            />
          </div>
          <p className="memora-flashcard-hint">Espace / clic pour retourner</p>
        </div>

        <div className="memora-flashcard-face memora-flashcard-back">
          <p className="memora-flashcard-back-kicker">Verso</p>
          <div className="memora-flashcard-body memora-flashcard-body-back">
            <CardContentPreview
              text={card.back_text}
              imageUrl={card.back_image_url}
              emptyLabel="Verso vide"
            />
          </div>
        </div>
      </motion.div>
    </button>
  );
}
