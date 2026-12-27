"use client";

import { Moon, Sun } from "lucide-react";
import { useSettings } from "@/lib/profile";

export default function ThemeToggle({ className = "" }) {
  const { settings, set } = useSettings();
  const light = settings.theme === "light";
  const label = light ? "Use dark colours" : "Use white colours";
  return (
    <button type="button" className={`btn btn-ghost p-2 ${className}`} aria-label={label} title={label} onClick={() => set("theme", light ? "dark" : "light")}>
      {light ? <Moon className="h-5 w-5" aria-hidden /> : <Sun className="h-5 w-5" aria-hidden />}
    </button>
  );
}
