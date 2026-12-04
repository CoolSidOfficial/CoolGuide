import {
  Laptop,
  Headphones,
  Tv,
  Wind,
  Snowflake,
  Refrigerator,
  Plane,
  Printer,
  BatteryCharging,
  Package,
} from "lucide-react";

const ICONS = {
  laptop: Laptop,
  headphones: Headphones,
  tv: Tv,
  wind: Wind,
  snowflake: Snowflake,
  refrigerator: Refrigerator,
  plane: Plane,
  printer: Printer,
  battery: BatteryCharging,
};

export default function CategoryIcon({ icon, className = "h-5 w-5", strokeWidth = 1.75 }) {
  const Icon = ICONS[icon] ?? Package;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

/** Square tile used where a product photo would go. The API has no images, so we
 *  show the category instead of a stock photo that might not match the product. */
export function CategoryTile({ icon, size = "md", className = "" }) {
  const sizes = {
    sm: "h-10 w-10 rounded-lg [&_svg]:h-5 [&_svg]:w-5",
    md: "h-12 w-12 rounded-xl [&_svg]:h-6 [&_svg]:w-6",
    lg: "h-16 w-16 rounded-2xl [&_svg]:h-8 [&_svg]:w-8",
  };
  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-accent/20 bg-accent/10 text-accent ${sizes[size]} ${className}`}
    >
      <CategoryIcon icon={icon} />
    </div>
  );
}
