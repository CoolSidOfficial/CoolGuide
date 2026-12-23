import { CATEGORIES } from "@/lib/categories";
import { GUIDES } from "@/lib/guides";
import { SITE } from "@/lib/site";

export default function sitemap() {
  const pages = ["", "/glider", "/compare", "/best-value", "/buying-guide", "/about", "/affiliate", "/contact", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 })),
    ...CATEGORIES.map((c) => ({ url: `${SITE.url}/category/${c.slug}`, changeFrequency: "weekly", priority: 0.6 })),
    ...GUIDES.map((g) => ({ url: `${SITE.url}/buying-guide/${g.slug}`, changeFrequency: "monthly", priority: 0.8 })),
  ];
}
