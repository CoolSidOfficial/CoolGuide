import { SITE } from "@/lib/site";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/profile"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
