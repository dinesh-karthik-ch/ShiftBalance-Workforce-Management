export const palettes = {
  light: {
    background: "#f7faff", surface: "#ffffff", subdued: "#eaf1ff", border: "#dce5f2",
    text: "#14213d", muted: "#5c6c86", accent: "#2457ff", button: "#2457ff", onButton: "#ffffff",
    brand: "#142d62", teal: "#2457ff", raised: "#ffffff", ice: "#dff7ff",
    danger: "#ad3d50", dangerSurface: "#fff0f3", warning: "#75501d", warningSurface: "#fff5e5",
    success: "#2457ff", successSurface: "#e7f6f7", statusBar: "dark-content",
  },
  dark: {
    background: "#0b1224", surface: "#151f35", subdued: "#1e2b45", border: "#2c3c5a",
    text: "#f1f5ff", muted: "#a9b9d3", accent: "#7c9dff", button: "#7c9dff", onButton: "#0b1224",
    brand: "#f1f5ff", teal: "#7c9dff", raised: "#1d2c46", ice: "#b8eeff",
    danger: "#ffadb9", dangerSurface: "#4a2b3b", warning: "#f6d18e", warningSurface: "#493c29",
    success: "#b8eeff", successSurface: "#1d3b50", statusBar: "light-content",
  },
};

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const TABS = ["Today", "Roster", "Hours", "Leave", "More"];

export function weekMonday(date = new Date()) {
  const day = new Date(date);
  day.setHours(12, 0, 0, 0);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
}
export function addWeek(value, offset) {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + 7 * offset);
  return weekMonday(date);
}
export function dateLabel(value, options = { weekday: "short", month: "short", day: "numeric" }) {
  if (!value) return "";
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value;
  return new Date(normalized).toLocaleDateString(undefined, options);
}
