import { ImageResponse } from "next/og";
import { PERSONAL_BLOG_POSTS, formatPostDate, getPersonalBlogPost } from "@/lib/personalBlog";
import { buildFlowPaths, flowSvgPath, hashString } from "@/lib/pathField";

/* Social preview card for a post, drawn at build time: the title over the
   post's own "field of paths" drawing. No external images or fonts. */

export const alt = "Blog post by Tian Zhang";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return PERSONAL_BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export default async function PostOpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPersonalBlogPost(slug);
  const title = post?.title ?? "Tian Zhang — Blog";
  const seed = hashString(slug);
  const paths = buildFlowPaths(13, seed);
  const t = 10 + (seed % 40);
  const { width, height } = size;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#f8f1e4",
          color: "#101727"
        }}
      >
        <svg height={height} style={{ position: "absolute", left: 0, top: 0 }} viewBox={`0 0 ${width} ${height}`} width={width}>
          {paths.map((path, i) => (
            <path
              key={i}
              d={flowSvgPath(path, width, height, t)}
              fill="none"
              stroke={path.accent ? "#0958d9" : "#101727"}
              strokeOpacity={path.accent ? 0.9 : 0.16}
              strokeWidth={path.accent ? 3 : 2}
            />
          ))}
        </svg>
        <div style={{ display: "flex", flexDirection: "column", padding: "70px 80px", width: "100%" }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#636b7a" }}>
            Tian Zhang · Blog
          </div>
          <div style={{ display: "flex", marginTop: 34, fontSize: 68, fontWeight: 700, lineHeight: 1.08, maxWidth: 940 }}>
            {title}
          </div>
          {post && (
            <div style={{ display: "flex", marginTop: 30, fontSize: 28, color: "#636b7a" }}>{formatPostDate(post.date)}</div>
          )}
        </div>
      </div>
    ),
    size
  );
}
