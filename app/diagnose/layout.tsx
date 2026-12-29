import type { Metadata } from "next";
import { createRouteMetadata } from "../lib/seo";

export const metadata: Metadata = createRouteMetadata({
  titleEn: "Car diagnosis",
  titleAr: "تشخيص أعطال السيارات",
  descriptionEn: "Describe car symptoms in Arabic or English and get preliminary AI guidance.",
  descriptionAr: "اشرح أعراض السيارة بالعربية أو الإنجليزية واحصل على إرشادات أولية بالذكاء الاصطناعي.",
  path: "/diagnose",
});

export default function DiagnoseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
