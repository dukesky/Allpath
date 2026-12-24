import type { ReactNode } from "react";
import { PERSONAL_SITE } from "@/lib/personalBlog";
import PersonalLink from "../PersonalLink";
import { bagel, mona } from "../fonts";
import { BLOG, ELSEWHERE, HOME, homeSection } from "../links";
import Wave from "./Wave";
import "./blog.css";

/** Frame for the blog index and the posts. The home page (`/tian`) draws its own. */
export default function PersonalBlogLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`shore ${bagel.variable} ${mona.variable}`}>
      <header className="top">
        <PersonalLink className="me" {...HOME}>
          {PERSONAL_SITE.author}
        </PersonalLink>
        <nav aria-label="Site">
          <PersonalLink {...homeSection("work")}>Work</PersonalLink>
          <PersonalLink {...homeSection("projects")}>Projects</PersonalLink>
          <PersonalLink {...BLOG}>Blog</PersonalLink>
        </nav>
      </header>
      {children}
      <footer className="beach">
        <Wave />
        <div className="in">
          <p>
            Written by <PersonalLink {...HOME}>{PERSONAL_SITE.author}</PersonalLink>, a machine learning engineer who
            works on search and builds AI products.
          </p>
          <p className="out">
            {ELSEWHERE.map((item) => (
              <a key={item.label} href={item.href} rel="me noopener">
                {item.label}
              </a>
            ))}
          </p>
        </div>
      </footer>
    </div>
  );
}
