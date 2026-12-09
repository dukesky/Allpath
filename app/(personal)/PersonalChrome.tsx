import { PERSONAL_SITE } from "@/lib/personalBlog";
import PersonalLink from "./PersonalLink";
import { BLOG, HOME, homeSection } from "./links";

/** Links out. Used by the home page and the footer. */
export const ELSEWHERE = [
  { label: "GitHub", href: "https://github.com/dukesky" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/tian-zhang-87b4a0165/" },
  { label: "X", href: "https://x.com/BriceTian" },
  { label: "Medium", href: "https://medium.com/@0tianzhang0" }
] as const;

/** Page width shared by header, footer and page sections. */
export const WRAP = "mx-auto w-full max-w-5xl px-5 sm:px-8";

const navLink = "transition-colors hover:text-p-ink";

/* Links between home page, blog and posts go through `PersonalLink`: absolute
   canonical URLs, with the all-path.com paths as the fallback. */
export function SiteHeader() {
  return (
    <header className={`${WRAP} relative z-10 flex items-center justify-between gap-4 py-6`}>
      <PersonalLink className="font-display text-xl font-semibold tracking-tight" {...HOME}>
        {PERSONAL_SITE.author}
      </PersonalLink>
      <nav aria-label="Site" className="flex items-center gap-5 text-sm text-p-muted sm:gap-7">
        <PersonalLink className={navLink} {...homeSection("about")}>
          About
        </PersonalLink>
        <PersonalLink className={navLink} {...homeSection("projects")}>
          Projects
        </PersonalLink>
        <PersonalLink className={`${navLink} font-medium text-p-ink`} {...BLOG}>
          Blog
        </PersonalLink>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className={`${WRAP} mt-20 pb-10`}>
      <div className="flex flex-col gap-3 border-t border-p-rule pt-6 text-sm text-p-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()}{" "}
          <PersonalLink className="text-p-body underline-offset-4 hover:underline" {...HOME}>
            {PERSONAL_SITE.author}
          </PersonalLink>{" "}
          · Builder of{" "}
          <a className="text-p-body underline-offset-4 hover:underline" href="https://all-path.com">
            AllPath
          </a>
        </p>
        <div className="flex flex-wrap gap-5">
          <PersonalLink className={navLink} {...BLOG}>
            Blog
          </PersonalLink>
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
