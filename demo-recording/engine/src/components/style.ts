import type { Theme } from "../model";

/** A theme colour at the given opacity. */
export function alpha(hex: string, opacity: number): string {
  const value = parseInt(hex.slice(1), 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${opacity})`;
}

export const pillStyle = (theme: Theme): React.CSSProperties => ({
  background: alpha(theme.surface, 0.9),
  color: theme.text,
  boxShadow: `0 10px 30px ${alpha("#000000", 0.35)}, inset 0 0 0 1px ${alpha(theme.text, 0.1)}`,
});
