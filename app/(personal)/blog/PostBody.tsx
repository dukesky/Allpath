import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { parseInline, type MdBlock } from "@/lib/miniMarkdown";

/* A post's text. Every post goes through here; the look is `.body` in blog.css. */

function Inline({ text }: { text: string }): ReactNode {
  return parseInline(text).map((node, i) => {
    switch (node.type) {
      case "strong":
        return <strong key={i}>{node.text}</strong>;
      case "em":
        return <em key={i}>{node.text}</em>;
      case "code":
        return <code key={i}>{node.text}</code>;
      case "link":
        return node.href.startsWith("/") ? (
          <Link key={i} href={node.href}>
            {node.text}
          </Link>
        ) : (
          <a key={i} href={node.href}>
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

function Items({ items }: { items: string[] }) {
  return items.map((item, i) => (
    <li key={i}>
      <Inline text={item} />
    </li>
  ));
}

function Block({ block }: { block: MdBlock }) {
  switch (block.type) {
    case "h2":
    case "h3": {
      const Heading = block.type;
      return (
        <Heading id={block.id}>
          <Inline text={block.text} />
        </Heading>
      );
    }
    case "ul":
      return (
        <ul>
          <Items items={block.items} />
        </ul>
      );
    case "ol":
      return (
        <ol>
          <Items items={block.items} />
        </ol>
      );
    case "quote":
      return (
        <blockquote>
          <Lines lines={block.lines} />
        </blockquote>
      );
    case "code":
      return <pre>{block.text}</pre>;
    case "hr":
      return <hr />;
    default:
      return (
        <p>
          <Lines lines={block.lines} />
        </p>
      );
  }
}

/** A post that opens with "**TL;DR**" and a list gets the two set apart as a summary. */
const isSummary = ([first, second]: MdBlock[]) =>
  first?.type === "p" && first.lines.join("") === "**TL;DR**" && second?.type === "ul";

export default function PostBody({ blocks }: { blocks: MdBlock[] }) {
  const lead = isSummary(blocks) ? 2 : 0;
  const render = (block: MdBlock, i: number) => <Block key={i} block={block} />;
  return (
    <div className="body">
      {lead > 0 && <div className="tldr">{blocks.slice(0, lead).map(render)}</div>}
      {blocks.slice(lead).map(render)}
    </div>
  );
}
