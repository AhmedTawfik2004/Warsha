import type { Metadata } from "next";
import { createRouteMetadata } from "../../lib/seo";

export const metadata: Metadata = createRouteMetadata({
  titleEn: "Car workshop category",
  titleAr: "تخصصات ورش السيارات",
  descriptionEn: "Browse car workshops by their automotive service category.",
  descriptionAr: "تصفح ورش السيارات حسب نوع الخدمة والتخصص.",
});

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
