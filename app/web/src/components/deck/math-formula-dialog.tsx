"use client";

import { useEffect, useRef } from "react";
import { Check, X } from "lucide-react";
import type { MathfieldElement } from "mathlive";
import "mathlive/fonts.css";
import "mathlive/static.css";

type MathFormulaDialogProps = {
  open: boolean;
  initialLatex?: string;
  onCancel: () => void;
  onConfirm: (latex: string) => void;
};

export function MathFormulaDialog({
  open,
  initialLatex = "",
  onCancel,
  onConfirm,
}: MathFormulaDialogProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<MathfieldElement | null>(null);

  useEffect(() => {
    if (!open || !hostRef.current) return;

    let disposed = false;
    const host = hostRef.current;

    void import("mathlive").then(() => {
      if (disposed || !host) return;

      host.innerHTML = "";
      const mf = document.createElement("math-field") as MathfieldElement;
      mf.className = "memora-mathfield";
      mf.value = initialLatex;
      mf.mathVirtualKeyboardPolicy = "manual";
      mf.style.width = "100%";
      host.appendChild(mf);
      fieldRef.current = mf;

      requestAnimationFrame(() => {
        mf.focus();
        window.mathVirtualKeyboard?.show();
      });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      disposed = true;
      window.removeEventListener("keydown", onKeyDown);
      window.mathVirtualKeyboard?.hide();
      fieldRef.current = null;
      host.innerHTML = "";
    };
  }, [open, initialLatex, onCancel]);

  if (!open) return null;

  return (
    <div
      className="memora-modal-backdrop memora-math-dialog-backdrop"
      onClick={onCancel}
      role="presentation"
    >
      <div
        className="memora-modal memora-math-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="math-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="memora-modal-header">
          <div>
            <p className="memora-kicker memora-kicker-accent">Formule</p>
            <h2 id="math-dialog-title" className="memora-modal-title">
              Insérer une formule
            </h2>
          </div>
          <button
            type="button"
            className="memora-btn memora-btn-secondary"
            onClick={onCancel}
            aria-label="Fermer"
          >
            <X size={16} strokeWidth={1.75} aria-hidden />
          </button>
        </div>

        <p className="memora-text-muted" style={{ marginBottom: "var(--memora-space-4)" }}>
          Tape ou utilise le clavier mathématique — pas besoin de connaître LaTeX.
        </p>

        <div ref={hostRef} className="memora-mathfield-host" />

        <div className="memora-modal-actions">
          <button
            type="button"
            className="memora-btn memora-btn-secondary"
            onClick={onCancel}
          >
            Annuler
          </button>
          <button
            type="button"
            className="memora-btn memora-btn-primary"
            onClick={() => {
              const latex = fieldRef.current?.getValue("latex")?.trim() ?? "";
              if (!latex) return;
              onConfirm(latex);
            }}
          >
            <Check size={16} strokeWidth={1.75} aria-hidden />
            Insérer
          </button>
        </div>
      </div>
    </div>
  );
}
