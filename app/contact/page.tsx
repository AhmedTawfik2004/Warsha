import type { Metadata } from "next";
import LegalPage from "../components/LegalPage";
import { createRouteMetadata } from "../lib/seo";

export const metadata: Metadata = createRouteMetadata({
  titleEn: "Contact Warsha",
  titleAr: "تواصل مع ورشة",
  descriptionEn: "Contact the Warsha team for account help or workshop listing corrections.",
  descriptionAr: "تواصل مع فريق ورشة لمساعدة الحساب أو تصحيح بيانات الورش.",
  path: "/contact",
});

export default function ContactPage() {
  return <LegalPage kind="contact" />;
}
