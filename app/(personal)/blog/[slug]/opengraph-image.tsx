import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { PERSONAL_BLOG_POSTS, getPersonalBlogPost } from "@/lib/personalBlog";

/* Social preview card for a post, drawn at build time: the title in the sky,
   over the same sea as the page. */

export const alt = "Blog post by Tian Zhang";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return PERSONAL_BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

const FISH = [
  { x: 760, y: 540, s: 1, body: "#ffc531", fin: "#ff9a2e" },
  { x: 880, y: 570, s: 0.8, body: "#ff9fb4", fin: "#ee6c8b" },
  { x: 990, y: 530, s: 1.25, body: "#ff7d5c", fin: "#e5472a" }
];

export default async function PostOpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const title = getPersonalBlogPost(slug)?.title ?? "Tian Zhang";
  const bagel = await readFile(join(process.cwd(), "app/(personal)/fonts/bagel-letters.ttf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(#f39aa6, #ffe3c4 75%)",
          color: "#0b2a3a",
          fontFamily: "Bagel"
        }}
      >
        <svg width={1200} height={630} viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M0 458Q150 432 300 454T600 456T900 452T1200 458V630H0Z" fill="#fafffc" />
          <path d="M0 466Q150 440 300 462T600 464T900 460T1200 466V630H0Z" fill="#2fa39b" />
          <path d="M0 560Q200 530 400 556T800 552T1200 560V630H0Z" fill="#17707a" />
          {FISH.map((f) => (
            <g key={f.x} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
              <path d="M-22 0L-54 -22Q-44 0 -54 22Z" fill={f.fin} />
              <ellipse rx="34" ry="26" fill={f.body} />
              <circle cx="14" cy="-4" r="12" fill="#fff" />
              <circle cx="17" cy="-4" r="8" fill="#0b2a3a" />
              <circle cx="20" cy="-7" r="3" fill="#fff" />
            </g>
          ))}
        </svg>
        <div style={{ display: "flex", flexDirection: "column", padding: "58px 72px", width: "100%" }}>
          <div style={{ display: "flex", fontSize: title.length > 60 ? 74 : 88, lineHeight: 1.04, maxWidth: 1050 }}>{title}</div>
        </div>
        <div style={{ position: "absolute", left: 72, bottom: 34, display: "flex", fontSize: 38, color: "#f4fcf9" }}>
          Tian Zhang
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Bagel", data: bagel, weight: 400, style: "normal" }] }
  );
}
