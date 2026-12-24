import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/* Social preview card, drawn at build time: the name afloat, as on the page. */

export const alt = "Tian Zhang, in big round letters floating on a calm sea";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FLOATS = [
  { label: "Agentic search", color: "#ffc531", left: 110, top: 432, turn: -3 },
  { label: "AI trading agent", color: "#ff6b4a", left: 470, top: 492, turn: 2 },
  { label: "Papers and essays", color: "#ffffff", left: 838, top: 440, turn: -2 }
];

export default async function HomeOpenGraphImage() {
  // ImageResponse cannot read woff2, so this is the same font as ttf, letters only.
  const bagel = await readFile(join(process.cwd(), "app/(personal)/tian/fonts/bagel-letters.ttf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(#f39aa6, #ffe3c4 58%)"
        }}
      >
        <div
          style={{ position: "absolute", left: 830, top: 215, width: 230, height: 230, borderRadius: 115, background: "#fff3cf" }}
        />
        <div
          style={{
            position: "absolute",
            top: 92,
            left: 0,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            fontFamily: "Bagel",
            fontSize: 218,
            color: "#127489",
            textShadow: "0 0 3px #fff, 0 6px 0 #fff"
          }}
        >
          Tian Zhang
        </div>
        <svg width={1200} height={630} viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M0 338Q150 312 300 334T600 336T900 332T1200 338V630H0Z" fill="#fafffc" />
          <path d="M0 346Q150 320 300 342T600 344T900 340T1200 346V630H0Z" fill="#2fa39b" />
          <path d="M0 470Q200 440 400 466T800 462T1200 470V630H0Z" fill="#17707a" />
        </svg>
        {FLOATS.map((f) => (
          <div
            key={f.label}
            style={{
              position: "absolute",
              left: f.left,
              top: f.top,
              display: "flex",
              padding: "15px 32px",
              borderRadius: 36,
              background: f.color,
              color: "#0b2a3a",
              fontSize: 30,
              transform: `rotate(${f.turn}deg)`
            }}
          >
            {f.label}
          </div>
        ))}
      </div>
    ),
    { ...size, fonts: [{ name: "Bagel", data: bagel, weight: 400, style: "normal" }] }
  );
}
