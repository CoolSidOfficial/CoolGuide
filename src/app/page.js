import Hero from "@/components/home/Hero";
import {
  ComparisonShowcase,
  Featured,
  Community,
} from "@/components/home/Sections";

export const metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <ComparisonShowcase />
      <Featured />
      <Community />
    </>
  );
}
