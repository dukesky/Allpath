import localFont from "next/font/local";

/* The home page and the blog share these. Both are under the SIL Open Font License. */
export const bagel = localFont({ src: "./fonts/bagel-fat-one.woff2", variable: "--font-bagel", display: "swap" });
export const mona = localFont({
  src: "./fonts/mona-sans.woff2",
  variable: "--font-mona",
  weight: "200 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }]
});
