"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { ToolbarButton } from "./ToolbarButton";

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  // During SSR, force a stable render (light mode default) to prevent hydration mismatch
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <ToolbarButton
      icon={isDark ? Sun03Icon : Moon02Icon}
      label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    />
  );
}
