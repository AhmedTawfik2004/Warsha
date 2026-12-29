import type { Metadata } from "next";
import { createRouteMetadata } from "../../lib/seo";

export const metadata: Metadata = createRouteMetadata({
  titleEn: "Workshop details",
  titleAr: "تفاصيل الورشة",
  descriptionEn: "View workshop services, contact information, location, and customer reviews.",
  descriptionAr: "اعرض خدمات الورشة وبيانات التواصل والموقع وتقييمات العملاء.",
});

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
