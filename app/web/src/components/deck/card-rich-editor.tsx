"use client";

import { useEffect, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Sigma,
} from "lucide-react";
import { InlineMath } from "@/components/deck/math-extension";
import { MathFormulaDialog } from "@/components/deck/math-formula-dialog";
import { Tooltip } from "@/components/ui/tooltip";
import {
  htmlToPlainPreview,
  isBlankHtml,
  toEditorContent,
} from "@/lib/card-content";
import { t } from "@/lib/i18n";

type CardRichEditorProps = {
  id: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  invalid?: boolean;
};

export function CardRichEditor({
  id,
  value,
  onChange,
  placeholder = t("card.writePlaceholder"),
  invalid = false,
}: CardRichEditorProps) {
  const [mathOpen, setMathOpen] = useState(false);
  const [mathDraft, setMathDraft] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        blockquote: false,
        horizontalRule: false,
      }),
      Placeholder.configure({ placeholder }),
      InlineMath,
    ],
    content: toEditorContent(value || ""),
    editorProps: {
      attributes: {
        id,
        class: `memora-rich-editor-content${invalid ? " is-invalid" : ""}`,
      },
    },
    onUpdate: ({ editor: current }) => {
      const html = current.getHTML();
      onChange(isBlankHtml(html) ? "" : html);
    },
  });

  useEffect(() => {
    if (!editor) return;
    const next = toEditorContent(value || "");
    const current = editor.getHTML();
    if (normalizeHtml(current) === normalizeHtml(next || "<p></p>")) return;

    editor.commands.setContent(next || "", { emitUpdate: false });

    // Migrate legacy $LaTeX$/Markdown into editor HTML on open
    if (normalizeHtml(value || "") !== normalizeHtml(next)) {
      onChange(isBlankHtml(next) ? "" : next);
    }
  }, [editor, value, onChange]);

  if (!editor) {
    return <div className="memora-rich-editor memora-rich-editor-loading" />;
  }

  return (
    <>
      <div className={`memora-rich-editor${invalid ? " is-invalid" : ""}`}>
        <div className="memora-rich-toolbar" role="toolbar" aria-label={t("card.formatting")}>
          <button
            type="button"
            className={toolbarClass(editor.isActive("bold"))}
            onClick={() => editor.chain().focus().toggleBold().run()}
            aria-label={t("card.bold")}
          >
            <Bold size={15} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className={toolbarClass(editor.isActive("italic"))}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            aria-label={t("card.italic")}
          >
            <Italic size={15} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className={toolbarClass(editor.isActive("bulletList"))}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            aria-label={t("card.bulletList")}
          >
            <List size={15} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className={toolbarClass(editor.isActive("orderedList"))}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            aria-label={t("card.numberedList")}
          >
            <ListOrdered size={15} strokeWidth={1.75} />
          </button>
          <span className="memora-rich-toolbar-sep" />
          <Tooltip content={t("card.mathFormula")}>
            <button
              type="button"
              className={toolbarClass(editor.isActive("inlineMath"))}
              onClick={() => {
                if (editor.isActive("inlineMath")) {
                  setMathDraft(String(editor.getAttributes("inlineMath").latex ?? ""));
                } else {
                  setMathDraft("");
                }
                setMathOpen(true);
              }}
              aria-label={t("card.insertFormula")}
            >
              <Sigma size={15} strokeWidth={1.75} />
              {t("card.formula")}
            </button>
          </Tooltip>
        </div>

        <EditorContent editor={editor} />

        {htmlToPlainPreview(value) ? null : (
          <span className="memora-sr-only">{placeholder}</span>
        )}
      </div>

      <MathFormulaDialog
        open={mathOpen}
        initialLatex={mathDraft}
        onCancel={() => setMathOpen(false)}
        onConfirm={(latex) => {
          if (editor.isActive("inlineMath")) {
            editor.chain().focus().updateMath(latex).run();
          } else {
            editor.chain().focus().insertMath(latex).run();
          }
          setMathOpen(false);
        }}
      />
    </>
  );
}

function toolbarClass(active: boolean) {
  return `memora-rich-tool${active ? " is-active" : ""}`;
}

function normalizeHtml(html: string) {
  return html.replace(/\s+/g, " ").trim();
}
