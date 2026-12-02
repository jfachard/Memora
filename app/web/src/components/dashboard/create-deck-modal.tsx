"use client";

import { DeckFormModal } from "@/components/dashboard/deck-form-modal";
import type { Deck } from "@/lib/types";

type CreateDeckModalProps = {
  open: boolean;
  onClose: () => void;
  onCreated: (deck: Deck) => void;
};

export function CreateDeckModal({
  open,
  onClose,
  onCreated,
}: CreateDeckModalProps) {
  return (
    <DeckFormModal
      open={open}
      onClose={onClose}
      onSaved={onCreated}
    />
  );
}
