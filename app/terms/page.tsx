import type { Metadata } from "next";
import LegalPage from "../components/LegalPage";
import { createRouteMetadata } from "../lib/seo";

export const metadata: Metadata = createRouteMetadata({
  titleEn: "Terms of use",
  titleAr: "الشروط والأحكام",
  descriptionEn: "Read the terms for using Warsha's workshop directory, diagnosis, and map.",
  descriptionAr: "اقرأ شروط استخدام دليل الورش والتشخيص والخريطة في ورشة.",
  path: "/terms",
});

export default function TermsPage() {
  return <LegalPage kind="terms" />;
}
