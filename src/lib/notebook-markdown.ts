// خط معالجة Markdown + LaTeX لدفاتر الملاحظات — منقول من موقعي الشخصي (mdx-preview / security / remark-video)
// يعمل على الخادم (القراءة) وعلى المتصفح (المعاينة داخل المحرر)

type HtmlNode = {
  type?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HtmlNode[];
  [key: string]: unknown;
};

type MarkdownNode = {
  type?: string;
  value?: string;
  lang?: string | null;
  children?: MarkdownNode[];
  data?: { hChildren?: MarkdownNode[]; [key: string]: unknown };
  [key: string]: unknown;
};

const CODE_FENCE_PATTERN = /(```[\s\S]*?```|~~~[\s\S]*?~~~)/g;
const HTML_TAG_PATTERN = /<\/?\s*([A-Za-z][A-Za-z0-9:-]*)(?:\s+[^<>]*)?\/?>/g;
const HTML_ATTRIBUTE_PATTERN =
  /\s+([A-Za-z_:][A-Za-z0-9_:.-]*)(?:\s*=\s*("[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\}|[^\s"'=<>`]+))?/g;
const DANGEROUS_MARKDOWN_LINK_PATTERN = /\]\(\s*(javascript:|vbscript:|data:|file:)[^)]+\)/gi;

const SAFE_HTML_TAGS = new Set([
  "a", "b", "blockquote", "br", "code", "details", "div", "em",
  "h1", "h2", "h3", "h4", "h5", "h6", "hr", "i", "img", "li", "ol",
  "p", "pre", "span", "strong", "summary", "table", "tbody", "td",
  "th", "thead", "tr", "u", "ul",
]);
const SAFE_HTML_ATTRIBUTES = new Set([
  "alt", "class", "classname", "height", "href", "id", "rel", "src",
  "style", "target", "title", "width",
]);
const URL_HTML_ATTRIBUTES = new Set(["href", "src"]);
const DANGEROUS_PROTOCOL_PATTERN = /^\s*(?:javascript|vbscript|data|file):/i;
const DANGEROUS_STYLE_PATTERN = /(?:expression\s*\(|javascript:|vbscript:|data:|file:)/i;

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function unwrapAttributeValue(value: string): string {
  return value.trim().replace(/^\{+|}+$/g, "").replace(/^['"]|['"]$/g, "").trim();
}

function isSafeHtmlAttribute(name: string, value: string | undefined): boolean {
  const lowerName = name.toLowerCase();
  if (lowerName.startsWith("on")) return false;
  if (
    !SAFE_HTML_ATTRIBUTES.has(lowerName) &&
    !lowerName.startsWith("aria-") &&
    !lowerName.startsWith("data-")
  ) {
    return false;
  }
  if (!value) return true;
  const unwrapped = unwrapAttributeValue(value);
  if (URL_HTML_ATTRIBUTES.has(lowerName)) return !DANGEROUS_PROTOCOL_PATTERN.test(unwrapped);
  if (lowerName === "style") return !DANGEROUS_STYLE_PATTERN.test(unwrapped);
  return true;
}

function sanitizeAllowedHtmlTag(tag: string, tagName: string): string {
  const lowerTagName = tagName.toLowerCase();
  if (!SAFE_HTML_TAGS.has(lowerTagName)) return escapeHtml(tag);
  if (/^<\s*\//.test(tag)) return `</${lowerTagName}>`;

  const safeAttributes: string[] = [];
  for (const match of tag.matchAll(HTML_ATTRIBUTE_PATTERN)) {
    const [, attributeName = "", attributeValue] = match;
    if (isSafeHtmlAttribute(attributeName, attributeValue)) {
      safeAttributes.push(attributeValue ? `${attributeName}=${attributeValue}` : attributeName);
    }
  }
  const closing = /\/\s*>$/.test(tag) ? " /" : "";
  return `<${lowerTagName}${safeAttributes.length ? ` ${safeAttributes.join(" ")}` : ""}${closing}>`;
}

/** يعيد بناء وسوم HTML من قائمة سماح: يحذف معالجات الأحداث والبروتوكولات الخطرة */
export function sanitizeMarkdownSource(source: string): string {
  return source
    .split(CODE_FENCE_PATTERN)
    .map((chunk) => {
      if (chunk.startsWith("```") || chunk.startsWith("~~~")) return chunk;
      return chunk
        .replace(HTML_TAG_PATTERN, (tag, tagName: string) => sanitizeAllowedHtmlTag(tag, tagName))
        .replace(DANGEROUS_MARKDOWN_LINK_PATTERN, "](#)");
    })
    .join("");
}

/* ----- \label / \ref / \eqref و align داخل KaTeX ----- */

type MathReferenceMap = Map<string, string>;

const BRACED_LABEL_PATTERN = /\\label\s*\{([^{}]+)\}/g;
const LOOSE_LABEL_PATTERN = /\\label\s*:?\s*([A-Za-z][\w.-]*)\s*:\s*([A-Za-z0-9_.:-]+)/g;
const BRACED_EQREF_PATTERN = /\\eqref\s*\{([^{}]+)\}/g;
const LOOSE_EQREF_PATTERN = /\\eqref\s*:?\s*([A-Za-z][\w.-]*)\s*:\s*([A-Za-z0-9_.:-]+)/g;
const BRACED_REF_PATTERN = /(^|[^A-Za-z])\\ref\s*\{([^{}]+)\}/g;
const LOOSE_REF_PATTERN =
  /(^|[^A-Za-z])\\ref\s*:?\s*([A-Za-z][\w.-]*)\s*:\s*([A-Za-z0-9_.:-]+)/g;

function normalizeReferenceId(value: string) {
  return value.replace(/\s+/g, "").replace(/^:+/, "");
}
function buildReferenceId(left: string, right: string) {
  return normalizeReferenceId(`${left}:${right}`);
}
function inferReferenceNumber(id: string) {
  return normalizeReferenceId(id).match(/(\d+)$/)?.[1] ?? "";
}

export function collectMathReferenceLabels(source: string): MathReferenceMap {
  const labels: MathReferenceMap = new Map();
  let nextLabelNumber = 1;

  function addLabel(id: string) {
    const normalizedId = normalizeReferenceId(id);
    if (!normalizedId || labels.has(normalizedId)) return;
    labels.set(normalizedId, inferReferenceNumber(normalizedId) || String(nextLabelNumber));
    nextLabelNumber += 1;
  }

  source.split(CODE_FENCE_PATTERN).forEach((chunk) => {
    if (chunk.startsWith("```") || chunk.startsWith("~~~")) return;
    for (const match of chunk.matchAll(BRACED_LABEL_PATTERN)) addLabel(match[1] ?? "");
    for (const match of chunk.matchAll(LOOSE_LABEL_PATTERN)) {
      addLabel(buildReferenceId(match[1] ?? "", match[2] ?? ""));
    }
  });

  return labels;
}

function getReferenceNumber(id: string, labels: MathReferenceMap) {
  const normalizedId = normalizeReferenceId(id);
  return labels.get(normalizedId) || inferReferenceNumber(normalizedId);
}
function formatEqref(id: string, labels: MathReferenceMap) {
  const number = getReferenceNumber(id, labels);
  return number ? `\\text{(${number})}` : "\\text{(?)}";
}
function formatRef(id: string, labels: MathReferenceMap) {
  const number = getReferenceNumber(id, labels);
  return number ? `\\text{${number}}` : "\\text{?}";
}

function normalizeKatexReferences(value: string, labels: MathReferenceMap) {
  return value
    .replace(BRACED_EQREF_PATTERN, (_, id: string) => formatEqref(id, labels))
    .replace(LOOSE_EQREF_PATTERN, (_, left: string, right: string) =>
      formatEqref(buildReferenceId(left, right), labels),
    )
    .replace(BRACED_REF_PATTERN, (_, prefix: string, id: string) => `${prefix}${formatRef(id, labels)}`)
    .replace(LOOSE_REF_PATTERN, (_, prefix: string, left: string, right: string) =>
      `${prefix}${formatRef(buildReferenceId(left, right), labels)}`,
    );
}

function normalizeKatexLabels(value: string, labels: MathReferenceMap, isDisplayMath: boolean) {
  const hasTag = /\\tag\*?\s*\{/.test(value);
  let usedGeneratedTag = false;

  function replacement(id: string) {
    const number = getReferenceNumber(id, labels);
    if (isDisplayMath && number && !hasTag && !usedGeneratedTag) {
      usedGeneratedTag = true;
      return `\\tag{${number}}`;
    }
    return "";
  }

  return value
    .replace(BRACED_LABEL_PATTERN, (_, id: string) => replacement(id))
    .replace(LOOSE_LABEL_PATTERN, (_, left: string, right: string) =>
      replacement(buildReferenceId(left, right)),
    );
}

function normalizeKatexMathValue(value: string, labels: MathReferenceMap, isDisplayMath: boolean) {
  const normalized = value
    .replace(/\\begin\{align\*?\}/g, "\\begin{aligned}")
    .replace(/\\end\{align\*?\}/g, "\\end{aligned}");
  return normalizeKatexLabels(normalizeKatexReferences(normalized, labels), labels, isDisplayMath);
}

export function normalizeKatexMarkdownSource(source: string) {
  return source
    .split(CODE_FENCE_PATTERN)
    .map((chunk) => {
      if (chunk.startsWith("```") || chunk.startsWith("~~~")) return chunk;
      return chunk
        .replace(/\$\$\s*\\begin\{align\*?\}/g, () => "$$\n\\begin{aligned}")
        .replace(/\\end\{align\*?\}\s*\$\$/g, () => "\\end{aligned}\n$$");
    })
    .join("");
}

function updateFirstTextChildValue(nodes: MarkdownNode[] | undefined, value: string): boolean {
  if (!Array.isArray(nodes)) return false;
  for (const child of nodes) {
    if (child.type === "text") {
      child.value = value;
      return true;
    }
    if (updateFirstTextChildValue(child.children, value)) return true;
  }
  return false;
}

function normalizeMathNodes(node: MarkdownNode, labels: MathReferenceMap) {
  if ((node.type === "math" || node.type === "inlineMath") && typeof node.value === "string") {
    const next = normalizeKatexMathValue(node.value, labels, node.type === "math");
    node.value = next;
    updateFirstTextChildValue(node.data?.hChildren, next);
  }
  if (!Array.isArray(node.children)) return;
  node.children.forEach((child) => normalizeMathNodes(child, labels));
}

export function createRemarkNormalizeKatexMath(labels: MathReferenceMap) {
  return function remarkNormalizeKatexMath() {
    return (tree: unknown) => {
      normalizeMathNodes(tree as MarkdownNode, labels);
    };
  };
}

/* ----- تغليف المعادلات البارزة $$...$$ لتتوسط السطر ----- */

const MATH_SCROLL_CLASS = "math-scroll";
const MATH_SCROLL_INNER_CLASS = "math-scroll__inner";

function getClassNames(node: HtmlNode) {
  const className = node.properties?.className ?? node.properties?.class;
  if (Array.isArray(className)) return className.map(String);
  if (typeof className === "string") return className.split(/\s+/).filter(Boolean);
  return [];
}
function hasClass(node: HtmlNode, className: string) {
  return getClassNames(node).includes(className);
}
function isDisplayMathNode(node: HtmlNode) {
  return node.type === "element" && hasClass(node, "katex-display");
}
function createWrapper(node: HtmlNode): HtmlNode {
  return {
    type: "element",
    tagName: "div",
    properties: { className: [MATH_SCROLL_CLASS] },
    children: [
      {
        type: "element",
        tagName: "div",
        properties: { className: [MATH_SCROLL_INNER_CLASS] },
        children: [node],
      },
    ],
  };
}
function wrapDisplayMath(parent: HtmlNode) {
  if (!Array.isArray(parent.children)) return;
  parent.children = parent.children.map((child) => {
    if (isDisplayMathNode(child) && !hasClass(parent, MATH_SCROLL_INNER_CLASS)) {
      return createWrapper(child);
    }
    wrapDisplayMath(child);
    return child;
  });
}

export function rehypeWrapDisplayMath() {
  return (tree: unknown) => {
    wrapDisplayMath(tree as HtmlNode);
  };
}

/* ----- ```video / ```youtube / ```vimeo → مشغّل مضمّن ----- */

const VIDEO_LANGUAGES = new Set(["video", "youtube", "vimeo"]);

function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value.trim());
}
function getYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?(?:[^#]*&)?v=([\w-]{11})/i,
    /youtu\.be\/([\w-]{11})/i,
    /youtube\.com\/embed\/([\w-]{11})/i,
    /youtube\.com\/shorts\/([\w-]{11})/i,
    /youtube\.com\/live\/([\w-]{11})/i,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}
function getVimeoId(url: string): string | null {
  return url.match(/vimeo\.com\/(?:video\/)?(\d+)/i)?.[1] ?? null;
}

function applyVideo(node: MarkdownNode) {
  const url = (node.value ?? "").trim();
  if (!isHttpUrl(url)) return;
  const youTubeId = getYouTubeId(url);
  const vimeoId = youTubeId ? null : getVimeoId(url);
  node.data = node.data ?? {};
  const data = node.data as Record<string, unknown>;

  if (youTubeId || vimeoId) {
    const embedSrc = youTubeId
      ? `https://www.youtube.com/embed/${youTubeId}`
      : `https://player.vimeo.com/video/${String(vimeoId)}`;
    data.hName = "div";
    data.hProperties = {
      className: ["blog-video", "blog-video--embed"],
      style:
        "position:relative;width:100%;aspect-ratio:16 / 9;margin:1.75rem 0;overflow:hidden;border-radius:0.75rem;background:#000;",
    };
    data.hChildren = [
      {
        type: "element",
        tagName: "iframe",
        properties: {
          src: embedSrc,
          title: "Embedded video",
          loading: "lazy",
          allow:
            "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
          allowFullScreen: true,
          style: "position:absolute;top:0;left:0;width:100%;height:100%;border:0;border-radius:0.75rem;",
        },
        children: [],
      },
    ];
    return;
  }

  data.hName = "video";
  data.hProperties = {
    controls: true,
    preload: "metadata",
    playsInline: true,
    src: url,
    className: ["blog-video"],
    style: "display:block;width:100%;margin:1.75rem auto;border-radius:0.75rem;background:#000;",
  };
  data.hChildren = [];
}

function visitVideoNodes(node: MarkdownNode) {
  if (node.type === "code" && typeof node.lang === "string" && VIDEO_LANGUAGES.has(node.lang.toLowerCase())) {
    applyVideo(node);
    return;
  }
  if (Array.isArray(node.children)) node.children.forEach(visitVideoNodes);
}

export function remarkVideo() {
  return (tree: unknown): void => {
    visitVideoNodes(tree as MarkdownNode);
  };
}

/** يجهّز نص الصفحة قبل تمريره إلى react-markdown */
export function prepareNotebookSource(source: string) {
  const normalized = normalizeKatexMarkdownSource(sanitizeMarkdownSource(source));
  return { normalized, labels: collectMathReferenceLabels(normalized) };
}
