import Hero from "@/components/home/Hero";
import {
  ComparisonShowcase,
  Featured,
  Community,
} from "@/components/home/Sections";
import JsonLd from "@/components/JsonLd";
import { pageMeta, publisher } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "CoolGuide Electronics: find the one that fits you",
  description: "Not sure which laptop, TV, AC or fridge to buy? Answer a few everyday questions and CoolGuide finds electronics that fit you, with reasons in plain words.",
  path: "/",
  absolute: true,
});

export default function Home() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: "CoolGuide Electronics", url: SITE.url, description: SITE.description, inLanguage: "en-IN", publisher }} />
      <Hero />
      <ComparisonShowcase />
      <Featured />
      <Community />
    </>
  );
}
