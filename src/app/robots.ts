import type { MetadataRoute } from "next";
import { getAppOrigin } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const origin = getAppOrigin();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/v1/admin/", "/api/v1/auth/", "/api/v1/cron/"],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
