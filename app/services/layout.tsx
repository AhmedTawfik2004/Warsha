import type { Metadata } from "next";
import { createRouteMetadata } from "../lib/seo";

export const metadata: Metadata = createRouteMetadata({
  titleEn: "Car services",
  titleAr: "خدمات السيارات",
  descriptionEn: "Explore car repair and maintenance services available through Warsha.",
  descriptionAr: "استكشف خدمات إصلاح وصيانة السيارات المتاحة عبر ورشة.",
  path: "/services",
});

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
