import type { Metadata } from "next";
import { createRouteMetadata } from "../lib/seo";

export const metadata: Metadata = createRouteMetadata({
  titleEn: "Workshop map",
  titleAr: "خريطة الورش",
  descriptionEn: "Find nearby specialist car workshops on the Warsha map.",
  descriptionAr: "اعثر على ورش السيارات المتخصصة القريبة منك على خريطة ورشة.",
  path: "/map",
});

export default function MapLayout({ children }: { children: React.ReactNode }) {
  return children;
}
