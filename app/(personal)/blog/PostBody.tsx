import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { parseInline, parseMarkdown, type MdBlock } from "@/lib/miniMarkdown";

/* Long-form typography for a post. One column, serif, about 68 characters a
   line on desktop. Every post goes through here, so they all read the same. */

const linkClass = "text-p-link underline decoration-p-link/40 underline-offset-[3px] hover:decoration-p-link";

function Inline({ text }: { text: string }): ReactNode {
  return parseInline(text).map((node, i) => {
    switch (node.type) {
      case "strong":
        return <strong key={i} className="font-semibold text-p-ink">{node.text}</strong>;
      case "em":
        return <em key={i}>{node.text}</em>;
      case "code":
        return (
          <code key={i} className="rounded bg-p-raise px-1.5 py-0.5 font-mono text-[0.85em]">
            {node.text}
          </code>
        );
      case "link":
        return node.href.startsWith("/") ? (
          <Link key={i} className={linkClass} href={node.href}>
            {node.text}
          </Link>
        ) : (
          <a key={i} className={linkClass} href={node.href}>
            {node.text}
          </a>
        );
      default:
        return <Fragment key={i}>{node.text}</Fragment>;
    }
  });
}

/** Lines of one paragraph, with the author's line breaks kept. */
function Lines({ lines }: { lines: string[] }) {
  return lines.map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      <Inline text={line} />
    </Fragment>
  ));
}

function Block({ block }: { block: MdBlock }) {
  switch (block.type) {
    case "h2":
      return (
        <h2
          className="mt-14 scroll-mt-8 font-display text-[1.75rem] font-semibold leading-tight tracking-tight text-p-ink sm:text-[2rem]"
          id={block.id}
        >
          <Inline text={block.text} />
        </h2>
      );
    case "h3":
      return (
        <h3 className="mt-10 scroll-mt-8 font-display text-[1.35rem] font-semibold leading-snug text-p-ink" id={block.id}>
          <Inline text={block.text} />
        </h3>
      );
    case "ul":
      return (
        <ul className="mt-6 space-y-2 pl-1">
          {block.items.map((item, i) => (
            <li key={i} className="relative pl-6">
              <span aria-hidden="true" className="absolute left-0 top-[0.72em] h-px w-3 bg-p-warm" />
              <Inline text={item} />
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="mt-6 list-decimal space-y-2 pl-6 marker:font-mono marker:text-[0.8em] marker:text-p-muted">
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              <Inline text={item} />
            </li>
          ))}
        </ol>
      );
    case "quote":
      return (
        <blockquote className="mt-7 border-l-2 border-p-warm pl-5 italic text-p-ink">
          <Lines lines={block.lines} />
        </blockquote>
      );
    case "code":
      return (
        <pre className="mt-7 overflow-x-auto rounded-xl bg-[#101727] p-5 font-mono text-[13px] leading-6 text-slate-100">
          {block.text}
        </pre>
      );
    case "hr":
      return <hr className="mx-auto mt-12 w-16 border-p-rule" />;
    default:
      return (
        <p className="mt-6">
          <Lines lines={block.lines} />
        </p>
      );
  }
}

export default function PostBody({ markdown }: { markdown: string }) {
  const blocks = parseMarkdown(markdown);
  return (
    <div className="font-prose text-[18px] leading-[1.72] text-p-body sm:text-[19.5px] [&>*:first-child]:mt-0">
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}
