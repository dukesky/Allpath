import Image from "next/image";
import type { ReactNode } from "react";
import { BLOG_URL, GITHUB_URL, SITE_URL, TIAN_URL } from "@/lib/siteLinks";
import { SITE_FONTS } from "./fonts";
import SiteLink from "./SiteLink";

export type NavItem = {
  label: string;
  href: string;
  /** Leave out of the header on phones, where one row has to be enough. */
  wideOnly?: boolean;
  /** Show on phones only. */
  phoneOnly?: boolean;
};

type Props = {
  children: ReactNode;
  nav: readonly NavItem[];
  /** Product this page belongs to, shown next to the AllPath name. */
  product?: { name: string; href: string; badge?: string };
  footer?: { note?: ReactNode; links?: readonly NavItem[] };
};

/** Page frame shared by the home page and the product pages: fonts, colours,
    header, footer. The personal site, the game and Group Chat have their own. */
export default function SiteShell({ children, nav, product, footer }: Props) {
  return (
    <div className={`site ${SITE_FONTS}`}>
      <a
        className="absolute -left-[9999px] z-10 bg-white px-4 py-3 focus:left-4 focus:top-4"
        href="#main"
      >
        Skip to content
      </a>
      <SiteHeader nav={nav} product={product} />
      <main className="flex-1" id="main">{children}</main>
      <SiteFooter {...footer} />
    </div>
  );
}

function SiteHeader({ nav, product }: Pick<Props, "nav" | "product">) {
  return (
    <header className="site-wrap flex min-h-[68px] flex-wrap items-center justify-between gap-x-8 py-2 lg:min-h-[80px]">
      <div className="flex items-center font-head tracking-[-0.02em]">
        <SiteLink
          aria-label="AllPath home"
          className="flex min-h-[44px] items-center gap-2.5 text-[22px] font-semibold"
          href={`${SITE_URL}/`}
        >
          <Image alt="" height={34} priority src="/allpath-mark.png" unoptimized width={34} />
          <span className={product ? "hidden sm:inline" : undefined}>AllPath</span>
        </SiteLink>
        {product && (
          <span className="ml-3.5 flex items-center gap-3 border-l border-ink/25 pl-3.5">
            <SiteLink className="flex min-h-[44px] items-center text-[19px] font-medium sm:text-[20px]" href={product.href}>
              {product.name}
            </SiteLink>
            {product.badge && <span className="font-text text-[15px] tracking-normal text-quiet">{product.badge}</span>}
          </span>
        )}
      </div>
      <nav aria-label="Main">
        <ul className="flex flex-wrap gap-x-[18px] text-[16px] md:gap-x-7">
          {nav.map((item) => (
            <li key={item.label} className={item.wideOnly ? "hidden md:block" : item.phoneOnly ? "md:hidden" : undefined}>
              <SiteLink
                className="inline-flex min-h-[44px] items-center decoration-1 underline-offset-4 hover:underline"
                href={item.href}
              >
                {item.label}
              </SiteLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

const FOOTER_LINKS: readonly NavItem[] = [
  { label: "About Tian", href: `${TIAN_URL}/` },
  { label: "Blog", href: `${BLOG_URL}/` },
  { label: "GitHub", href: GITHUB_URL },
  { label: "Contact", href: `${SITE_URL}/contact` }
];

function SiteFooter({ note, links = FOOTER_LINKS }: { note?: ReactNode; links?: readonly NavItem[] }) {
  return (
    <footer className="on-ink bg-ink py-14 text-white">
      <div className="site-wrap flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <div className="max-w-[40em]">
          {note ?? (
            <p className="font-head text-[clamp(28px,3vw,40px)] font-semibold leading-[1.1] tracking-[-0.03em]">
              Built by Tian Zhang.
            </p>
          )}
          <p className="mt-3.5 text-[15px] text-white/75">© {new Date().getFullYear()} AllPath</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-7 text-[16px]">
            {links.map((item) => (
              <li key={item.label}>
                <SiteLink
                  className="inline-flex min-h-[44px] items-center underline decoration-1 underline-offset-4 hover:decoration-2"
                  href={item.href}
                >
                  {item.label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

/** A full-width band of the page. */
export function Section({
  children,
  id,
  tone = "mist",
  className = ""
}: {
  children: ReactNode;
  id?: string;
  tone?: "mist" | "white" | "ink";
  className?: string;
}) {
  const tones = { mist: "", white: "bg-white", ink: "on-ink bg-ink text-white" };
  return (
    <section className={`py-section ${tones[tone]} ${className}`} id={id}>
      <div className="site-wrap">{children}</div>
    </section>
  );
}
