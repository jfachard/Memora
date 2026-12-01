"use client";

import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import katex from "katex";
import { useMemo } from "react";

export function MathNodeView({ node, selected }: NodeViewProps) {
  const latex = String(node.attrs.latex ?? "");

  const html = useMemo(() => {
    try {
      return katex.renderToString(latex || "\\;", {
        throwOnError: false,
        displayMode: false,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <NodeViewWrapper
      as="span"
      className={`memora-math-chip${selected ? " is-selected" : ""}`}
      contentEditable={false}
    >
      <span dangerouslySetInnerHTML={{ __html: html }} />
    </NodeViewWrapper>
  );
}
