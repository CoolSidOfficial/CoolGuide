import OwnProducts from "@/components/compare/OwnProducts";
import CompareView from "@/components/compare/CompareView";

export const metadata = {
  title: "Compare electronics side by side",
  description:
    "Compare up to three products side by side, see exactly where they differ, and check each one against your own priorities.",
  alternates: { canonical: "/compare" },
};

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
