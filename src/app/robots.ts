import { MetadataRoute } from "next";
import { siteUrl } from "@/core/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/_next/", "/sitemap.xml", "/robots.txt"],
      },
    ],
    sitemap: siteUrl("/sitemap.xml"),
  };
}
