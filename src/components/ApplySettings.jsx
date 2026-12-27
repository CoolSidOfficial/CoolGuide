"use client";

import { useEffect } from "react";
import { useSettings } from "@/lib/profile";

/** Applies the choices from profile settings to every page. */
export default function ApplySettings() {
  const { settings } = useSettings();
  useEffect(() => {
    document.documentElement.style.fontSize = settings.bigText ? "115%" : "";
  }, [settings.bigText]);
  useEffect(() => {
    const light = settings.theme === "light";
    document.documentElement.dataset.theme = light ? "light" : "dark";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#ffffff" : "#0a0b0d");
  }, [settings.theme]);
  return null;
}
