/**
 * A deliberately small Markdown subset for the personal blog (`/blog`).
 *
 * Essays need headings, paragraphs, lists, quotes, links and emphasis — not
 * a Markdown pipeline. This parser covers exactly that and returns plain data,
 * so it is easy to test and the page decides how each block looks.
 *
 * Blocks:  `## h2`, `### h3`, paragraphs, `- ` / `1. ` lists, `> ` quotes,
 *          fenced code (```), and `---` on its own line as a divider.
 * Inline:  `**bold**`, `*italic*`, `` `code` ``, `[text](https://…)`.
 *
 * A single newline inside a paragraph is kept as a line break: the essays use
 * short stacked lines ("Fewer human layers. / Faster information flow.").
 * Raw HTML is not supported; it renders as the text it is.
 */

export type MdBlock =
  | { type: "h2" | "h3"; text: string; id: string }
  | { type: "p"; lines: string[] }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "quote"; lines: string[] }
  | { type: "code"; text: string }
  | { type: "hr" };

export type MdInline =
  | { type: "text"; text: string }
  | { type: "strong" | "em" | "code"; text: string }
  | { type: "link"; text: string; href: string };

const BULLET = /^[-*]\s+/;
const NUMBERED = /^\d+[.)]\s+/;

/** "What about managers?" → "what-about-managers". */
export function slugifyHeading(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[`*_"'’“”]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

export function parseMarkdown(source: string): MdBlock[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: MdBlock[] = [];
  const usedIds = new Map<string, number>();
  let i = 0;

  const headingId = (text: string) => {
    const base = slugifyHeading(text);
    const seen = usedIds.get(base) ?? 0;
    usedIds.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen + 1}`;
  };

  /** Consume consecutive lines matching `test`, with `strip` removed. */
  const take = (test: RegExp, strip: RegExp): string[] => {
    const out: string[] = [];
    while (i < lines.length && test.test(lines[i].trim())) {
      out.push(lines[i].trim().replace(strip, "").trim());
      i += 1;
    }
    return out;
  };

  while (i < lines.length) {
    const line = lines[i].trim();
    if (line === "") {
      i += 1;
    } else if (line.startsWith("```")) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1; // closing fence
      blocks.push({ type: "code", text: code.join("\n") });
    } else if (/^###\s+/.test(line)) {
      const text = line.replace(/^###\s+/, "");
      blocks.push({ type: "h3", text, id: headingId(text) });
      i += 1;
    } else if (/^##\s+/.test(line)) {
      const text = line.replace(/^##\s+/, "");
      blocks.push({ type: "h2", text, id: headingId(text) });
      i += 1;
    } else if (/^-{3,}$/.test(line)) {
      blocks.push({ type: "hr" });
      i += 1;
    } else if (BULLET.test(line)) {
      blocks.push({ type: "ul", items: take(BULLET, BULLET) });
    } else if (NUMBERED.test(line)) {
      blocks.push({ type: "ol", items: take(NUMBERED, NUMBERED) });
    } else if (line.startsWith(">")) {
      blocks.push({ type: "quote", lines: take(/^>/, /^>\s?/).filter(Boolean) });
    } else {
      const para: string[] = [];
      while (i < lines.length) {
        const next = lines[i].trim();
        if (
          next === "" ||
          /^#{2,3}\s+/.test(next) ||
          /^-{3,}$/.test(next) ||
          BULLET.test(next) ||
          NUMBERED.test(next) ||
          next.startsWith(">") ||
          next.startsWith("```")
        ) {
          break;
        }
        para.push(next);
        i += 1;
      }
      blocks.push({ type: "p", lines: para });
    }
  }
  return blocks;
}

const INLINE = /\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Only web links and in-site paths become links; anything else stays text. */
function isSafeHref(href: string): boolean {
  return /^https?:\/\//i.test(href) || (href.startsWith("/") && !href.startsWith("//")) || href.startsWith("#");
}

export function parseInline(text: string): MdInline[] {
  const out: MdInline[] = [];
  const push = (chunk: string) => {
    if (!chunk) return;
    const last = out[out.length - 1];
    if (last && last.type === "text") last.text += chunk;
    else out.push({ type: "text", text: chunk });
  };

  let cursor = 0;
  for (const match of text.matchAll(INLINE)) {
    const at = match.index ?? 0;
    push(text.slice(cursor, at));
    cursor = at + match[0].length;
    const [whole, strong, em, code, linkText, href] = match;
    if (strong !== undefined) out.push({ type: "strong", text: strong });
    else if (em !== undefined) out.push({ type: "em", text: em });
    else if (code !== undefined) out.push({ type: "code", text: code });
    else if (linkText !== undefined && href !== undefined && isSafeHref(href)) {
      out.push({ type: "link", text: linkText, href });
    } else push(whole);
  }
  push(text.slice(cursor));
  return out;
}

/** The words a reader actually reads: markup and link targets removed. */
export function plainText(source: string): string {
  return parseMarkdown(source)
    .map((block) => {
      switch (block.type) {
        case "h2":
        case "h3":
          return block.text;
        case "p":
        case "quote":
          return block.lines.join(" ");
        case "ul":
        case "ol":
          return block.items.join(" ");
        case "code":
          return block.text;
        default:
          return "";
      }
    })
    .map((text) =>
      parseInline(text)
        .map((node) => node.text)
        .join("")
    )
    .filter(Boolean)
    .join("\n");
}

export function countWords(source: string): number {
  const words = plainText(source).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu);
  return words ? words.length : 0;
}
