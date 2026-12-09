"use client";

import { useRef, useState } from "react";
import { FileUp, LoaderCircle } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { API_PATHS } from "@memora/shared";

import { apiFetch } from "@/lib/api";
import { t } from "@/lib/i18n";
import { uploadPdf } from "@/lib/upload";
import type { Deck } from "@/lib/types";

type ImportPdfButtonProps = {
  deckId: string;
  sourcePdfUrl?: string | null;
  onImported: (deck: Deck) => void;
  onError?: (message: string | null) => void;
};

export function ImportPdfButton({
  deckId,
  sourcePdfUrl,
  onImported,
  onError,
}: ImportPdfButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    setLoading(true);
    onError?.(null);

    try {
      const { url } = await uploadPdf(file);
      const deck = await apiFetch<Deck>(API_PATHS.decks.byId(deckId), {
        method: "PATCH",
        body: JSON.stringify({ source_pdf_url: url }),
      });
      onImported(deck);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : t("deck.couldntAttachPdf"));
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      <Tooltip content={t("deck.pdfHint")}>
        <button
          type="button"
          className="memora-btn memora-btn-secondary"
          disabled={loading}
          onClick={() => inputRef.current?.click()}
        >
          {loading ? (
            <LoaderCircle size={16} strokeWidth={1.75} className="memora-spin" aria-hidden />
          ) : (
            <FileUp size={16} strokeWidth={1.75} aria-hidden />
          )}
          {loading
            ? t("deck.attachingPdf")
            : sourcePdfUrl
              ? t("deck.replacePdf")
              : t("deck.attachPdf")}
        </button>
      </Tooltip>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={(event) => void onPick(event.target.files?.[0])}
      />
    </>
  );
}
