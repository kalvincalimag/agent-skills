import type { Panel, Theme } from "../model";
import { alpha } from "./style";

const RADIUS = 14;

/**
 * A neutral shell around real footage. It never draws app UI: "browser" shows three
 * dots, "window" shows the storyboard's own title, "none" only rounds the corners.
 */
export const WindowFrame: React.FC<{ panel: Panel; theme: Theme; raised?: boolean; children: React.ReactNode }> = ({ panel, theme, raised, children }) => {
  const { content, bar } = panel;
  return (
    <div
      className="absolute overflow-hidden"
      style={{
        left: content.x,
        top: content.y - bar,
        width: content.w,
        height: content.h + bar,
        borderRadius: RADIUS,
        background: theme.surface,
        boxShadow: `0 ${raised ? 36 : 28}px ${raised ? 90 : 70}px ${alpha("#000000", raised ? 0.55 : 0.45)}, 0 0 0 1px ${alpha(theme.text, 0.09)}`,
      }}
    >
      {bar > 0 ? (
        <div className="relative flex items-center gap-2 px-4" style={{ height: bar, borderBottom: `1px solid ${alpha(theme.text, 0.07)}` }}>
          {panel.frame === "browser"
            ? [0, 1, 2].map((dot) => <span key={dot} className="block rounded-full" style={{ width: 12, height: 12, background: alpha(theme.text, 0.16) }} />)
            : null}
          {panel.title ? (
            <span className="absolute inset-x-0 text-center font-medium" style={{ fontSize: 15, color: theme.muted }}>
              {panel.title}
            </span>
          ) : null}
        </div>
      ) : null}
      <div className="relative" style={{ width: content.w, height: content.h }}>
        {children}
      </div>
    </div>
  );
};
