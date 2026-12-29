import type { MetadataRoute } from "next";
import { SITE_URL } from "./lib/siteUrl";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/workshops",
    "/map",
    "/diagnose",
    "/about",
    "/services",
    "/list-shop",
    "/privacy",
    "/terms",
    "/contact",
  ];

  return routes.map(path => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
