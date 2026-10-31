"use client";

import { useTranslations } from "next-intl";
import Icon from "@/components/ui/Icon";
import { useTheme } from "@/lib/theme";

type Props = {
  /** `sheet` is the labelled full-width row inside the mobile menu. */
  variant?: "capsule" | "sheet";
  className?: string;
  tabIndex?: number;
};

export default function ThemeToggle({ variant = "capsule", className = "", tabIndex }: Props) {
  const t = useTranslations("Navbar");
  const { theme, setTheme } = useTheme();
  const dark = theme === "dark";
  const label = t(dark ? "themeToLight" : "themeToDark");

  return (
    <button
      type="button"
      className={`theme-toggle theme-toggle--${variant} ${className}`}
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={variant === "capsule" ? label : undefined}
      title={variant === "capsule" ? label : undefined}
      tabIndex={tabIndex}
    >
      <Icon name={dark ? "light_mode" : "dark_mode"} size={variant === "sheet" ? 20 : 18} />
      {variant === "sheet" && <span>{label}</span>}
    </button>
  );
}
