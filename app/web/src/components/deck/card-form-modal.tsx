"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save, X } from "lucide-react";
import { AuthErrorBanner } from "@/components/auth/auth-error-banner";
import { FormField } from "@/components/auth/form-field";
import { CardContentPreview } from "@/components/deck/card-content-preview";
import { CardRichEditor } from "@/components/deck/card-rich-editor";
import { ImageUploadField } from "@/components/deck/image-upload-field";
import { API_PATHS } from "@memora/shared";

import { apiFetch } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { Card } from "@/lib/types";
import {
  cardFormSchema,
  toCardPayload,
  type CardFormInput,
} from "@/lib/validations/card";

type CardFormModalProps = {
  open: boolean;
  deckId: string;
  card?: Card | null;
  onClose: () => void;
  onSaved: (card: Card) => void;
};

export function CardFormModal({
  open,
  deckId,
  card,
  onClose,
  onSaved,
}: CardFormModalProps) {
  const isEdit = Boolean(card);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CardFormInput>({
    resolver: zodResolver(cardFormSchema),
    defaultValues: {
      front_text: "",
      back_text: "",
      front_image_url: "",
      back_image_url: "",
    },
  });

  const frontText = watch("front_text");
  const backText = watch("back_text");
  const frontImage = watch("front_image_url");
  const backImage = watch("back_image_url");

  useEffect(() => {
    if (!open) return;

    reset({
      front_text: card?.front_text ?? "",
      back_text: card?.back_text ?? "",
      front_image_url: card?.front_image_url ?? "",
      back_image_url: card?.back_image_url ?? "",
    });
    clearErrors();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (document.querySelector(".memora-math-dialog")) return;
      onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, card, reset, clearErrors, onClose]);

  if (!open) return null;

  const onSubmit = handleSubmit(async (values) => {
    clearErrors("root");
    try {
      const payload = toCardPayload(values);
      const saved = isEdit && card
        ? await apiFetch<Card>(API_PATHS.cards.byId(deckId, card._id), {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : await apiFetch<Card>(API_PATHS.cards.root(deckId), {
            method: "POST",
            body: JSON.stringify(payload),
          });

      onSaved(saved);
      onClose();
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : t("card.couldntSave"),
      });
    }
  });

  return (
    <div className="memora-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="memora-modal memora-modal-wide memora-modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-form-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="memora-modal-header">
          <div>
            <p className="memora-kicker memora-kicker-accent">
              {isEdit ? t("card.editingKicker") : t("card.newKicker")}
            </p>
            <h2 id="card-form-title" className="memora-modal-title">
              {isEdit ? t("card.editTitle") : t("card.addTitle")}
            </h2>
          </div>
          <button
            type="button"
            className="memora-btn memora-btn-secondary"
            onClick={onClose}
            aria-label={t("common.close")}
          >
            <X size={16} strokeWidth={1.75} aria-hidden />
          </button>
        </div>

        <form className="memora-card-form memora-modal-body" onSubmit={onSubmit} noValidate>
          <div className="memora-modal-scroll">
            {errors.root?.message ? (
              <AuthErrorBanner message={errors.root.message} />
            ) : null}

            <div className="memora-card-form-grid">
              <div className="memora-card-form-col">
                <FormField
                  id="front_text"
                  label={t("card.front")}
                  error={errors.front_text?.message}
                >
                  <Controller
                    name="front_text"
                    control={control}
                    render={({ field }) => (
                      <CardRichEditor
                        id="front_text"
                        value={field.value}
                        onChange={field.onChange}
                        placeholder={t("card.frontPlaceholder")}
                        invalid={Boolean(errors.front_text)}
                      />
                    )}
                  />
                </FormField>

                <ImageUploadField
                  label={t("card.frontImage")}
                  value={frontImage}
                  onChange={(url) => setValue("front_image_url", url, { shouldDirty: true })}
                  onClear={() => setValue("front_image_url", "", { shouldDirty: true })}
                />

                <div className="memora-field">
                  <span className="memora-label">{t("card.frontPreview")}</span>
                  <CardContentPreview text={frontText ?? ""} imageUrl={frontImage} />
                </div>
              </div>

              <div className="memora-card-form-col">
                <FormField
                  id="back_text"
                  label={t("card.back")}
                  error={errors.back_text?.message}
                >
                  <Controller
                    name="back_text"
                    control={control}
                    render={({ field }) => (
                      <CardRichEditor
                        id="back_text"
                        value={field.value}
                        onChange={field.onChange}
                        placeholder={t("card.backPlaceholder")}
                        invalid={Boolean(errors.back_text)}
                      />
                    )}
                  />
                </FormField>

                <ImageUploadField
                  label={t("card.backImage")}
                  value={backImage}
                  onChange={(url) => setValue("back_image_url", url, { shouldDirty: true })}
                  onClear={() => setValue("back_image_url", "", { shouldDirty: true })}
                />

                <div className="memora-field">
                  <span className="memora-label">{t("card.backPreview")}</span>
                  <CardContentPreview text={backText ?? ""} imageUrl={backImage} />
                </div>
              </div>
            </div>
          </div>

          <div className="memora-modal-actions">
            <button
              type="button"
              className="memora-btn memora-btn-secondary"
              onClick={onClose}
            >
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              className="memora-btn memora-btn-primary"
              disabled={isSubmitting}
            >
              {isEdit ? (
                <Save size={16} strokeWidth={1.75} aria-hidden />
              ) : (
                <Plus size={16} strokeWidth={1.75} aria-hidden />
              )}
              {isSubmitting
                ? t("card.saving")
                : isEdit
                  ? t("card.save")
                  : t("card.addSubmit")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
