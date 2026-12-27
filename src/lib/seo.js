import { SITE } from "./site";

/** Title, description, canonical address and share preview for one page. */
export function pageMeta({ title, description, path, image = "/electronics_home.jpg", type = "website", absolute = false }) {
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type, siteName: SITE.name, locale: "en_IN", url: path, title, description, images: [{ url: image }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export const breadcrumbs = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE.url}${path}` })),
});

export const publisher = { "@type": "Organization", name: SITE.name, url: "https://cool-guide.com" };
