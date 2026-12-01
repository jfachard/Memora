import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { MathNodeView } from "@/components/deck/math-node-view";

export type MathAttrs = {
  latex: string;
};

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    inlineMath: {
      insertMath: (latex: string) => ReturnType;
      updateMath: (latex: string) => ReturnType;
    };
  }
}

export const InlineMath = Node.create({
  name: "inlineMath",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      latex: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-latex") ?? "",
        renderHTML: (attributes) => ({
          "data-latex": attributes.latex,
        }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-type="math"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-type": "math",
        class: "memora-math",
      }),
      `$${HTMLAttributes["data-latex"] ?? ""}$`,
    ];
  },

  addCommands() {
    return {
      insertMath:
        (latex: string) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: { latex },
          }),
      updateMath:
        (latex: string) =>
        ({ commands }) =>
          commands.updateAttributes(this.name, { latex }),
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(MathNodeView);
  },
});
