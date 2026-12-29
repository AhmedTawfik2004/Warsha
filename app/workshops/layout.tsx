import type { Metadata } from "next";
import { createRouteMetadata } from "../lib/seo";

export const metadata: Metadata = createRouteMetadata({
  titleEn: "Car workshops",
  titleAr: "ورش السيارات",
  descriptionEn: "Browse Cairo car workshops by service, location, and customer reviews.",
  descriptionAr: "تصفح ورش السيارات في القاهرة حسب الخدمة والموقع وتقييمات العملاء.",
  path: "/workshops",
});

export default function WorkshopsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
