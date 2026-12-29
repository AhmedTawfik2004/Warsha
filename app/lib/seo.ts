import type { Metadata } from "next";
import { SITE_URL } from "./siteUrl";

type RouteSeo = {
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  path?: string;
};

export function createRouteMetadata({
  titleEn,
  titleAr,
  descriptionEn,
  descriptionAr,
  path,
}: RouteSeo): Metadata {
  const title = `${titleEn} | ${titleAr}`;
  const description = `${descriptionEn} ${descriptionAr}`;
  const url = path ? `${SITE_URL}${path}` : SITE_URL;

  return {
    title,
    description,
    alternates: path ? { canonical: url } : undefined,
    openGraph: {
      type: "website",
      title,
      description,
      url,
      siteName: "Warsha | ورشة",
      locale: "en_US",
      alternateLocale: ["ar_EG"],
      images: [{ url: "/warsha-logo-en.png", alt: "Warsha | ورشة" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/warsha-logo-en.png"],
    },
  };
}
