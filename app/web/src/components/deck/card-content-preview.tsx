"use client";

import { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  htmlToPlainPreview,
  isHtmlContent,
  renderCardHtml,
} from "@/lib/card-content";
import { t } from "@/lib/i18n";

type CardContentPreviewProps = {
  text: string;
  imageUrl?: string | null;
  emptyLabel?: string;
};

export function CardContentPreview({
  text,
  imageUrl,
  emptyLabel = t("card.empty"),
}: CardContentPreviewProps) {
  const trimmed = text.trim();
  const htmlMode = isHtmlContent(trimmed);

  const safeHtml = useMemo(
    () => (htmlMode ? renderCardHtml(trimmed) : ""),
    [htmlMode, trimmed],
  );

  const empty = htmlMode
    ? htmlToPlainPreview(trimmed).length === 0
    : trimmed.length === 0;

  return (
    <div className="memora-card-preview">
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" className="memora-card-preview-image" />
      ) : null}
      {empty ? (
        <p className="memora-text-muted">{emptyLabel}</p>
      ) : htmlMode ? (
        <div
          className="memora-md"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      ) : (
        <div className="memora-md">
          <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
            {trimmed}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
}
