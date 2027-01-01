import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  // Bagholder Simulator is a static Vite build copied into public/trading/game/
  // (source: github.com/dukesky/allpath-trading-game, scripts/sync-to-site.sh).
  // Game code is content-hashed (safe to cache forever); art changes rarely.
  async headers() {
    return [
      {
        source: "/trading/game/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }]
      },
      {
        source: "/trading/game/art/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }]
      },
      // The petting pages (/mypets, /pets): one picture pack per animal, named by its content.
      {
        source: "/pet/pack/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }]
      },
      // Unlisted demo pages, one shelter or breeder animal each.
      {
        source: "/pets/demo/:animal/pack/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }]
      }
    ];
  },
  // Group Chat's avatars became small WebP files. Saved profiles in readers'
  // browsers and shared conversations still hold the old addresses.
  async redirects() {
    return [
      // The petting page moved when a second one, with ordinary cats, came along.
      { source: "/pet", destination: "/mypets", permanent: false },
      {
        source: "/avatars/:name([^/]+)\\.(png|jpg|jpeg)",
        destination: "/avatars/:name.webp",
        permanent: true
      }
    ];
  },
  async rewrites() {
    return [
      { source: "/trading/game", destination: "/trading/game/index.html" },
      { source: "/trading/game/", destination: "/trading/game/index.html" },
      { source: "/mypets", destination: "/mypets/index.html" },
      { source: "/mypets/little", destination: "/mypets/little/index.html" },
      { source: "/pets", destination: "/pets/index.html" },
      { source: "/pets/demo/:animal(vesper|mocha|samson|fortuna)", destination: "/pets/demo/:animal/index.html" }
    ];
  }
};

export default nextConfig;
