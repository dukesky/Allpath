import Link from "next/link";
import { PERSONAL_SITE } from "@/lib/personalBlog";

/** Links out. Used by the home page and the footer. */
export const ELSEWHERE = [
  { label: "GitHub", href: "https://github.com/dukesky" },
  { label: "X", href: "https://x.com/BriceTian" },
  { label: "Medium", href: "https://medium.com/@0tianzhang0" }
] as const;

/** Page width shared by header, footer and page sections. */
export const WRAP = "mx-auto w-full max-w-5xl px-5 sm:px-8";

const navLink = "transition-colors hover:text-p-ink";

/* In-site links are plain paths (`/tian`, `/blog/...`): the middleware serves
   both trees on both personal hosts, so they work everywhere. Links to the
   AllPath product sites are absolute, because `/` on a personal host is the
   personal site. */
export function SiteHeader() {
  return (
    <header className={`${WRAP} relative z-10 flex items-center justify-between gap-4 py-6`}>
      <Link className="font-display text-xl font-semibold tracking-tight" href={PERSONAL_SITE.homePath}>
        {PERSONAL_SITE.author}
      </Link>
      <nav aria-label="Site" className="flex items-center gap-5 text-sm text-p-muted sm:gap-7">
        <Link className={navLink} href={`${PERSONAL_SITE.homePath}#about`}>
          About
        </Link>
        <Link className={navLink} href={`${PERSONAL_SITE.homePath}#projects`}>
          Projects
        </Link>
        <Link className={navLink} href={PERSONAL_SITE.blogPath}>
          Blog
        </Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className={`${WRAP} mt-20 pb-10`}>
      <div className="flex flex-col gap-3 border-t border-p-rule pt-6 text-sm text-p-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {PERSONAL_SITE.author} · Builder of{" "}
          <a className="text-p-body underline-offset-4 hover:underline" href="https://all-path.com">
            AllPath
          </a>
        </p>
        <div className="flex flex-wrap gap-5">
          <Link className={navLink} href={PERSONAL_SITE.blogPath}>
            Blog
          </Link>
          {ELSEWHERE.map((item) => (
            <a key={item.label} className={navLink} href={item.href} rel="me noopener">
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

/** Small mono label above a section or a title. */
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-p-muted">{children}</p>;
}
