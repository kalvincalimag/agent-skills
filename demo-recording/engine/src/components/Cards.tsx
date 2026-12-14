// The opening and closing cards.
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { ResolvedDemo } from "../model";

const Disclosures: React.FC<{ lines: string[]; color: string }> = ({ lines, color }) =>
  lines.length ? (
    <div className="absolute inset-x-0 flex flex-col items-center gap-1.5" style={{ bottom: 64, color, fontSize: 20 }}>
      {lines.map((line) => <span key={line}>{line}</span>)}
    </div>
  ) : null;

function useRise(delay = 0) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: frame - delay, fps, config: { damping: 20, stiffness: 110 } });
  return { opacity: progress, transform: `translateY(${(1 - progress) * 18}px)` };
}

export const Intro: React.FC<{ demo: ResolvedDemo }> = ({ demo }) => {
  const { theme, intro } = demo;
  const brand = useRise(0);
  const title = useRise(4);
  const subtitle = useRise(10);
  return (
    <AbsoluteFill className="items-center justify-center">
      <div className="flex flex-col items-center text-center" style={{ maxWidth: 1400 }}>
        {theme.logoSrc ? <Img src={staticFile(theme.logoSrc)} style={{ height: 56, marginBottom: 36, ...brand }} /> : null}
        {!theme.logoSrc && theme.brandName ? (
          <div className="font-semibold uppercase" style={{ fontSize: 18, letterSpacing: "0.24em", color: theme.muted, marginBottom: 28, ...brand }}>{theme.brandName}</div>
        ) : null}
        <div className="font-semibold" style={{ fontSize: 76, letterSpacing: "-0.025em", lineHeight: 1.05, ...title }}>{intro.title}</div>
        {intro.subtitle ? <div style={{ fontSize: 32, color: theme.muted, marginTop: 22, ...subtitle }}>{intro.subtitle}</div> : null}
      </div>
      {intro.note ? <div className="absolute inset-x-0 text-center" style={{ bottom: 64, fontSize: 20, color: theme.muted }}>{intro.note}</div> : null}
      <Disclosures lines={intro.disclosures} color={theme.muted} />
    </AbsoluteFill>
  );
};

export const Outro: React.FC<{ demo: ResolvedDemo }> = ({ demo }) => {
  const frame = useCurrentFrame();
  const { theme, outro } = demo;
  const title = useRise(6);
  const recap = useRise(12);
  const fadeIn = demo.mode === "showcase" ? interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" }) : 1;
  return (
    <AbsoluteFill className="items-center justify-center" style={{ opacity: fadeIn, backgroundColor: theme.bg }}>
      <div className="flex flex-col items-center text-center" style={{ maxWidth: 1400 }}>
        <div className="font-semibold" style={{ fontSize: 64, letterSpacing: "-0.025em", lineHeight: 1.08, ...title }}>{outro.title}</div>
        {outro.recap ? <div style={{ fontSize: 30, color: theme.muted, marginTop: 20, ...recap }}>{outro.recap}</div> : null}
      </div>
      <Disclosures lines={outro.disclosures} color={theme.muted} />
    </AbsoluteFill>
  );
};
