import Hero from "@/components/home/Hero";
import {
  Pillars,
  ComparisonShowcase,
  DiscoverPreview,
  Featured,
  Community,
  FinalCta,
} from "@/components/home/Sections";

export const metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <Pillars />
      <ComparisonShowcase />
      <DiscoverPreview />
      <Featured />
      <Community />
      <FinalCta />
    </>
  );
}
