import type { MetadataRoute } from "next";
import { siteUrl } from "./site";

// Generated at build time into out/sitemap.xml.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: new URL("/", siteUrl).href, changeFrequency: "monthly", priority: 1 },
    { url: new URL("/beyond/", siteUrl).href, changeFrequency: "yearly", priority: 0.5 },
  ];
}
