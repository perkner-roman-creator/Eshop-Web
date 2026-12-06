import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/checkout", "/cart", "/dekujeme", "/odhlasit"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
