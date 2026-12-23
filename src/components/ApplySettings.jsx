"use client";

import { useEffect } from "react";
import { useSettings } from "@/lib/profile";

/** Applies the choices from profile settings to every page. */
export default function ApplySettings() {
  const { settings } = useSettings();
  useEffect(() => {
    document.documentElement.style.fontSize = settings.bigText ? "115%" : "";
  }, [settings.bigText]);
  return null;
}
