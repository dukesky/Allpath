import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Characters | AllPath Group Chat" };

export default function AgentsLayout({ children }: { children: ReactNode }) {
  return children;
}
