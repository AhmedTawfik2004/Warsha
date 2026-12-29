import type { Metadata } from "next";
import LegalPage from "../components/LegalPage";
import { createRouteMetadata } from "../lib/seo";

export const metadata: Metadata = createRouteMetadata({
  titleEn: "Privacy policy",
  titleAr: "سياسة الخصوصية",
  descriptionEn: "Learn how Warsha handles diagnosis chats, location, voice input, and account data.",
  descriptionAr: "تعرف على كيفية تعامل ورشة مع محادثات التشخيص والموقع والصوت وبيانات الحساب.",
  path: "/privacy",
});

export default function PrivacyPolicyPage() {
  return <LegalPage kind="privacy" />;
}
