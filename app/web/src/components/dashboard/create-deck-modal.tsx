"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { AuthErrorBanner } from "@/components/auth/auth-error-banner";
import { FormField } from "@/components/auth/form-field";
import { apiFetch } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { Deck } from "@/lib/types";
import {
  createDeckSchema,
  DECK_CATEGORIES,
  DECK_CATEGORY_LABELS,
  type CreateDeckInput,
  type CreateDeckPayload,
} from "@/lib/validations/deck";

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
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CreateDeckInput, unknown, CreateDeckPayload>({
    resolver: zodResolver(createDeckSchema),
    defaultValues: {
      title: "",
      categories: [],
      tags: "",
    },
  });

  useEffect(() => {
    if (!open) return;

    reset({ title: "", categories: [], tags: "" });
    clearErrors();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, reset, clearErrors]);

  if (!open) return null;

  const onSubmit = handleSubmit(async (data) => {
    clearErrors("root");

    try {
      const deck = await apiFetch<Deck>("/decks", {
        method: "POST",
        body: JSON.stringify(data),
      });
      onCreated(deck);
      onClose();
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error ? error.message : t("deck.couldntCreate"),
      });
    }
  });

  return (
    <div className="memora-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="memora-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-deck-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="memora-modal-header">
          <div>
            <p className="memora-kicker memora-kicker-accent">{t("deck.newDeckKicker")}</p>
            <h2 id="create-deck-title" className="memora-modal-title">
              {t("deck.createTitle")}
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

        <form className="memora-auth-form" onSubmit={onSubmit} noValidate>
          {errors.root?.message ? (
            <AuthErrorBanner message={errors.root.message} />
          ) : null}

          <FormField id="title" label={t("deck.titleLabel")} error={errors.title?.message}>
            <input
              id="title"
              type="text"
              maxLength={100}
              className={`memora-input${errors.title ? " memora-input-error" : ""}`}
              {...register("title")}
            />
          </FormField>

          <FormField
            id="categories"
            label={t("deck.categoriesLabel")}
            error={errors.categories?.message}
          >
            <div className="memora-category-grid">
              {DECK_CATEGORIES.map((category) => (
                <label key={category} className="memora-category-option">
                  <input
                    type="checkbox"
                    value={category}
                    {...register("categories")}
                  />
                  <span>{DECK_CATEGORY_LABELS[category]}</span>
                </label>
              ))}
            </div>
          </FormField>

          <FormField
            id="tags"
            label={t("deck.tagsLabel")}
            error={
              typeof errors.tags?.message === "string"
                ? errors.tags.message
                : undefined
            }
          >
            <input
              id="tags"
              type="text"
              placeholder={t("deck.tagsPlaceholder")}
              className="memora-input"
              {...register("tags")}
            />
          </FormField>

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
              <Plus size={16} strokeWidth={1.75} aria-hidden />
              {isSubmitting ? t("deck.creating") : t("deck.createSubmit")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
