"use client";

import { Image as ImageIcon, Pencil, Trash2 } from "lucide-react";
import { CardContentPreview } from "@/components/deck/card-content-preview";
import type { Card } from "@/lib/types";

type CardRowProps = {
  card: Card;
  onEdit: (card: Card) => void;
  onDelete: (card: Card) => void;
};

export function CardRow({ card, onEdit, onDelete }: CardRowProps) {
  const hasImage = Boolean(card.front_image_url || card.back_image_url);

  return (
    <article className="memora-card-row">
      <div className="memora-card-row-main">
        <div className="memora-card-row-top">
          <p className="memora-kicker">Recto</p>
          {hasImage ? (
            <span className="memora-pill memora-pill-new">
              <ImageIcon size={12} strokeWidth={1.75} aria-hidden />
              Image
            </span>
          ) : null}
        </div>
        <CardContentPreview text={card.front_text} imageUrl={card.front_image_url} />
        <details className="memora-card-back-details">
          <summary>Voir le verso</summary>
          <CardContentPreview text={card.back_text} imageUrl={card.back_image_url} />
        </details>
      </div>

      <div className="memora-card-row-actions">
        <button
          type="button"
          className="memora-btn memora-btn-secondary"
          onClick={() => onEdit(card)}
        >
          <Pencil size={16} strokeWidth={1.75} aria-hidden />
          Éditer
        </button>
        <button
          type="button"
          className="memora-btn memora-btn-secondary memora-btn-danger"
          onClick={() => onDelete(card)}
        >
          <Trash2 size={16} strokeWidth={1.75} aria-hidden />
          Supprimer
        </button>
      </div>
    </article>
  );
}
