import type { MetadataRoute } from "next";

// Demo build: ask search engines not to index anything.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
