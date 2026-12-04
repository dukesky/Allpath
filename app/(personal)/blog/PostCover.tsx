import { buildFlowPaths, flowSvgPath, hashString, travellerAt } from "@/lib/pathField";

/**
 * Header graphic for a post: a still of the same "field of paths" as the home
 * page animation, seeded by the slug so every post gets its own drawing with
 * no extra work. Decorative only.
 */
export default function PostCover({ slug, className = "" }: { slug: string; className?: string }) {
  // Stretched to whatever box it is given; strokes and dots keep their size.
  const W = 1600;
  const H = 200;
  const seed = hashString(slug);
  const paths = buildFlowPaths(13, seed);
  const t = 10 + (seed % 40);

  return (
    <svg
      aria-hidden="true"
      className={`block w-full ${className}`}
      preserveAspectRatio="none"
      viewBox={`0 0 ${W} ${H}`}
    >
      {paths.map((path, i) => (
        <path
          key={i}
          d={flowSvgPath(path, W, H, t)}
          fill="none"
          stroke={path.accent ? "var(--p-link)" : "var(--p-ink)"}
          strokeLinecap="round"
          strokeOpacity={path.accent ? 0.9 : 0.22}
          strokeWidth={path.accent ? 2 : 1.2}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {paths.map((path, i) => {
        const dot = travellerAt(path, t);
        return (
          // A zero-length round-capped stroke: stays a circle when the box stretches.
          <path
            key={i}
            d={`M${(dot.u * W).toFixed(1)} ${(dot.y * H).toFixed(1)}h0`}
            fill="none"
            stroke={path.accent ? "var(--p-link)" : "var(--p-warm)"}
            strokeLinecap="round"
            strokeOpacity={dot.alpha}
            strokeWidth={path.accent ? 9 : 6}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}
