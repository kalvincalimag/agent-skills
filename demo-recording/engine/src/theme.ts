import type { Storyboard } from "./schema";
import type { Theme } from "./model";

export const defaultTheme = { accent: "#8AA4FF", bg: "#0A0A0C", surface: "#151518", fontFamily: "Inter" } as const;

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Fills in the neutral-dark defaults and picks text colours that read on the chosen background. */
export function resolveTheme(theme: Storyboard["theme"], mediaPath: (relative: string) => string): Theme {
  const bg = theme.bgColor ?? defaultTheme.bg;
  const light = luminance(bg) > 0.5;
  return {
    brandName: theme.brandName ?? "",
    accent: theme.accentColor ?? defaultTheme.accent,
    bg,
    surface: theme.surfaceColor ?? (light ? "#FFFFFF" : defaultTheme.surface),
    text: light ? "#111114" : "#EDEDF0",
    muted: light ? "#5C5C66" : "#8B8B94",
    fontFamily: theme.fontFamily ?? defaultTheme.fontFamily,
    fontSrc: theme.fontPath ? mediaPath(theme.fontPath) : null,
    logoSrc: theme.logoPath ? mediaPath(theme.logoPath) : null,
  };
}
