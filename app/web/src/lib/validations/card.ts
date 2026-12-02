import { z } from "zod";
import { htmlToPlainPreview, isBlankHtml, isHtmlContent } from "@/lib/card-content";
import { t } from "@/lib/i18n";

function requiredCardSide(message: string) {
  return z.string().refine((value) => {
    const trimmed = value.trim();
    if (!trimmed) return false;
    if (isHtmlContent(trimmed)) return !isBlankHtml(trimmed);
    return htmlToPlainPreview(trimmed).length > 0 || trimmed.length > 0;
  }, message);
}

export const cardFormSchema = z.object({
  front_text: requiredCardSide(t("validation.frontRequired")),
  back_text: requiredCardSide(t("validation.backRequired")),
  front_image_url: z.string().optional(),
  back_image_url: z.string().optional(),
});

export type CardFormInput = z.infer<typeof cardFormSchema>;

export function toCardPayload(values: CardFormInput) {
  return {
    front_text: values.front_text.trim(),
    back_text: values.back_text.trim(),
    front_image_url: values.front_image_url?.trim() || null,
    back_image_url: values.back_image_url?.trim() || null,
  };
}
