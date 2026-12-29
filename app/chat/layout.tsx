import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Workshop chat",
  robots: { index: false, follow: false },
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return children;
}
