import type { Metadata } from "next";
import { createRouteMetadata } from "../lib/seo";

export const metadata: Metadata = createRouteMetadata({
  titleEn: "About Warsha",
  titleAr: "من نحن",
  descriptionEn: "Learn about Warsha, a bilingual Egyptian directory for car workshops.",
  descriptionAr: "تعرف على ورشة، دليل مصري ثنائي اللغة لورش السيارات.",
  path: "/about",
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
