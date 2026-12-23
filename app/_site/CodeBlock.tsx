import type { ReactNode } from "react";
import CopyButton from "./CopyButton";

/** Dark block for commands or a prompt. `copy` is what lands on the
    clipboard; leave it out for text that is not meant to be run. */
export default function CodeBlock({
  children,
  copy,
  copyLabel = "Copy",
  label,
  className = ""
}: {
  children: string;
  copy?: string;
  copyLabel?: string;
  label?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`on-ink min-w-0 overflow-hidden rounded-[14px] bg-ink text-white ${className}`}>
      {label && <p className="px-5 pt-4 text-[15px] text-white/75">{label}</p>}
      <div className="flex flex-col gap-x-6 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <pre className="min-w-0 whitespace-pre-wrap font-mono text-[13px] leading-[1.7] [overflow-wrap:anywhere] sm:text-[14px]">
          {children}
        </pre>
        {copy && (
          <div className="mt-3 shrink-0 whitespace-nowrap sm:mt-0">
            <CopyButton label={copyLabel} text={copy} tone="dark" />
          </div>
        )}
      </div>
    </div>
  );
}
