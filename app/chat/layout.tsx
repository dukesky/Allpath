import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/pageMetadata";
import { SITE_URL } from "@/lib/siteLinks";

export const metadata: Metadata = pageMetadata({
  title: "Group Chat (archived) | AllPath",
  description:
    "Several AI characters in one conversation. An early AllPath project: no longer developed, still open to try with your own OpenRouter key.",
  url: `${SITE_URL}/chat`
});

export default function ChatLayout({ children }: { children: ReactNode }) {
  return children;
}
