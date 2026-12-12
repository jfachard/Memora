import katex from "katex";
import sanitizeHtml from "sanitize-html";

const MATH_SPAN_RE =
  /<span[^>]*data-type=["']math["'][^>]*data-latex=["']([^"']*)["'][^>]*>.*?<\/span>/gi;
const LOOKS_LIKE_HTML_RE = /<\/?[a-z][\s\S]*>/i;
const HAS_EDITOR_MATH_RE = /data-type=["']math["']/i;
const LEGACY_DOLLAR_MATH_RE = /\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/;
const KATEX_MARKER_RE = /%%KATEX_(\d+)%%/g;

export function isHtmlContent(value: string) {
  return LOOKS_LIKE_HTML_RE.test(value);
}

export function hasMathContent(value: string) {
  return HAS_EDITOR_MATH_RE.test(value) || LEGACY_DOLLAR_MATH_RE.test(value);
}

export function htmlToPlainPreview(html: string) {
  return html
    .replace(
      /<span[^>]*data-type=["']math["'][^>]*data-latex=["']([^"']*)["'][^>]*>.*?<\/span>/gi,
      " $1 ",
    )
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function toEditorContent(raw: string) {
  const value = raw.trim();
  if (!value) return "";

  if (
    HAS_EDITOR_MATH_RE.test(value) &&
    !LEGACY_DOLLAR_MATH_RE.test(stripMathSpans(value))
  ) {
    return value;
  }

  if (isHtmlContent(value)) {
    return convertLegacyMarkup(protectAndConvertDollars(value));
  }

  const withMath = convertDollarMath(value);
  const withMarks = convertLegacyMarkup(withMath);
  return `<p>${withMarks}</p>`;
}

/** HTML with KaTeX math rendered (same pipeline as web). */
export function renderCardHtml(html: string) {
  const normalized = toEditorContent(html);
  const katexChunks: string[] = [];

  const withPlaceholders = normalized.replace(
    MATH_SPAN_RE,
    (_match, latex: string) => {
      const decoded = decodeHtmlEntities(latex);
      try {
        katexChunks.push(
          katex.renderToString(decoded, {
            throwOnError: false,
            displayMode: false,
          }),
        );
      } catch {
        katexChunks.push(escapeText(decoded));
      }
      return `%%KATEX_${katexChunks.length - 1}%%`;
    },
  );

  const cleaned = sanitizeHtml(withPlaceholders, {
    allowedTags: [
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "code",
      "pre",
      "ul",
      "ol",
      "li",
      "blockquote",
      "h1",
      "h2",
      "h3",
      "h4",
      "span",
      "div",
      "img",
    ],
    allowedAttributes: {
      span: ["class", "data-type", "data-latex"],
      div: ["class"],
      img: ["src", "alt"],
      code: ["class"],
      p: ["class"],
    },
  });

  return cleaned.replace(
    KATEX_MARKER_RE,
    (_m, index: string) => katexChunks[Number(index)] ?? "",
  );
}

export type CardPreviewDocOptions = {
  fontSize: number;
  color: string;
  textAlign: "left" | "center";
  backgroundColor?: string;
};

/** Full HTML document for WebView (KaTeX CSS + body). */
export function buildCardPreviewDocument(
  html: string,
  options: CardPreviewDocOptions,
) {
  const body = renderCardHtml(html);
  const bg = options.backgroundColor ?? "transparent";
  const align = options.textAlign;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.min.css" />
  <style>
    html, body {
      margin: 0;
      padding: 0;
      background: ${bg};
      color: ${options.color};
      font-size: ${options.fontSize}px;
      line-height: 1.45;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      text-align: ${align};
      -webkit-text-size-adjust: 100%;
      overflow: hidden;
    }
    body { padding: 0; }
    p { margin: 0 0 0.5em; }
    p:last-child { margin-bottom: 0; }
    strong, b { font-weight: 700; }
    em, i { font-style: italic; }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.9em;
      background: #efede8;
      border-radius: 6px;
      padding: 1px 4px;
    }
    ul, ol { margin: 0.4em 0; padding-left: 1.25em; text-align: left; }
    li { margin-bottom: 0.25em; text-align: left; }
    .katex { font-size: 1.05em; }
    .katex-display { margin: 0.4em 0; overflow-x: auto; overflow-y: hidden; }
    img { max-width: 100%; height: auto; }
  </style>
</head>
<body>
  <div id="root">${body}</div>
  <script>
    (function () {
      function report() {
        var h = Math.ceil(document.getElementById("root").getBoundingClientRect().height);
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(String(Math.max(h, 24)));
        }
      }
      report();
      setTimeout(report, 50);
      setTimeout(report, 200);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(report).catch(function () {});
      }
    })();
  </script>
</body>
</html>`;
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
  return converted.replace(
    /\0MATH(\d+)\0/g,
    (_m, index: string) => placeholders[Number(index)] ?? "",
  );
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

function escapeText(value: string) {
  return value
    .replaceAll("&", "&amp;")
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
