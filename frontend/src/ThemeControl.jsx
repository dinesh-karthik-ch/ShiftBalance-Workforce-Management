import { Moon, Sun } from "lucide-react";

export default function ThemeControl({ onChange, isDarkMode }) {
  const Icon = isDarkMode ? Sun : Moon;
  const next = isDarkMode ? "light" : "dark";
  return <button type="button" className="sb-theme-trigger" onClick={() => onChange(next)}
    aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
    <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
  </button>;
}
