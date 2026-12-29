import type { Metadata } from "next";
import { createRouteMetadata } from "../lib/seo";

export const metadata: Metadata = createRouteMetadata({
  titleEn: "List your workshop",
  titleAr: "سجل ورشتك",
  descriptionEn: "Submit your car workshop to the Warsha directory for review.",
  descriptionAr: "أرسل بيانات ورشة السيارات لإضافتها إلى دليل ورشة بعد المراجعة.",
  path: "/list-shop",
});

export default function ListShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
