import OwnProducts from "@/components/compare/OwnProducts";
import CompareView from "@/components/compare/CompareView";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Compare electronics side by side",
  description: "Compare up to three laptops, TVs, ACs or other electronics side by side. See where they differ and which one suits what matters to you.",
  path: "/compare",
});

export default function ComparePage() {
  return (
    <div className="container-page py-10 pb-28 sm:py-14">
      <CompareView />
      <div className="mt-16">
        <OwnProducts />
      </div>
    </div>
  );
}
