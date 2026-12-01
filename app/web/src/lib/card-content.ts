import DOMPurify from "isomorphic-dompurify";
import katex from "katex";

const MATH_SPAN_RE = /<span[^>]*data-type=["']math["'][^>]*data-latex=["']([^"']*)["'][^>]*>.*?<\/span>/gi;
const LOOKS_LIKE_HTML_RE = /<\/?[a-z][\s\S]*>/i;
const HAS_EDITOR_MATH_RE = /data-type=["']math["']/i;
const LEGACY_DOLLAR_MATH_RE = /\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/;

export function isHtmlContent(value: string) {
  return LOOKS_LIKE_HTML_RE.test(value);
}

export function isBlankHtml(html: string) {
  const text = html
    .replace(/<span[^>]*data-type=["']math["'][^>]*>.*?<\/span>/gi, "x")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim();
  return text.length === 0;
}

export function htmlToPlainPreview(html: string) {
  return html
    .replace(/<span[^>]*data-type=["']math["'][^>]*data-latex=["']([^"']*)["'][^>]*>.*?<\/span>/gi, " $1 ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Convertit l'ancien Markdown/$LaTeX$ (ou HTML TipTap naïf) vers le HTML éditeur avec puces formule. */
export function toEditorContent(raw: string) {
  const value = raw.trim();
  if (!value) return "";

  if (HAS_EDITOR_MATH_RE.test(value) && !LEGACY_DOLLAR_MATH_RE.test(stripMathSpans(value))) {
    return value;
  }

  if (isHtmlContent(value)) {
    return convertLegacyMarkup(protectAndConvertDollars(value));
  }

  const withMath = convertDollarMath(value);
  const withMarks = convertLegacyMarkup(withMath);
  return `<p>${withMarks}</p>`;
}

export function renderCardHtml(html: string) {
  const normalized = toEditorContent(html);
  const withMath = normalized.replace(MATH_SPAN_RE, (_match, latex: string) => {
    const decoded = decodeHtmlEntities(latex);
    try {
      return katex.renderToString(decoded, {
        throwOnError: false,
        displayMode: false,
      });
    } catch {
      return decoded;
    }
  });

  return DOMPurify.sanitize(withMath, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ["data-type", "data-latex", "class"],
  });
}

function stripMathSpans(value: string) {
  return value.replace(MATH_SPAN_RE, "");
}

function mathSpan(latex: string) {
  const safe = encodeHtmlAttr(latex.trim());
  return `<span data-type="math" data-latex="${safe}" class="memora-math"></span>`;
}

function convertDollarMath(text: string) {
  return text
    .replace(/\$\$([\s\S]+?)\$\$/g, (_m, latex: string) => mathSpan(latex))
    .replace(/\$([^$\n]+?)\$/g, (_m, latex: string) => mathSpan(latex));
}

function protectAndConvertDollars(html: string) {
  const placeholders: string[] = [];
  const protectedHtml = html.replace(MATH_SPAN_RE, (match) => {
    placeholders.push(match);
    return `\0MATH${placeholders.length - 1}\0`;
  });

  const converted = convertDollarMath(protectedHtml);
  return converted.replace(/\0MATH(\d+)\0/g, (_m, index: string) => placeholders[Number(index)] ?? "");
}

function convertLegacyMarkup(text: string) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
}

function encodeHtmlAttr(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function decodeHtmlEntities(value: string) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}
