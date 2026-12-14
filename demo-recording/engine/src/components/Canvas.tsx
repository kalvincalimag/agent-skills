import { AbsoluteFill } from "remotion";
import type { Theme } from "../model";
import { alpha } from "./style";

/** The quiet background every window sits on. */
export const Canvas: React.FC<{ theme: Theme }> = ({ theme }) => (
  <AbsoluteFill
    style={{
      background: [
        `radial-gradient(60% 45% at 50% 108%, ${alpha(theme.accent, 0.12)} 0%, transparent 70%)`,
        `radial-gradient(120% 90% at 50% -10%, ${theme.surface} 0%, ${theme.bg} 62%)`,
      ].join(", "),
    }}
  />
);
