import { loadFont } from "@remotion/fonts";
import interUrl from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2";
import { useState } from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { DESIGN_HEIGHT, DESIGN_WIDTH, type DemoProps, type Theme } from "../model";
import { AudioLayer } from "./AudioLayer";
import { Canvas } from "./Canvas";
import { Intro, Outro } from "./Cards";
import { AuditBadge, ChapterChips } from "./Overlays";
import { Scene } from "./Scene";

loadFont({ family: "Inter", url: interUrl, weight: "100 900" });

function useThemeFont(theme: Theme) {
  useState(() => (theme.fontSrc ? loadFont({ family: theme.fontFamily, url: staticFile(theme.fontSrc) }) : null));
}

export const Demo: React.FC<DemoProps> = ({ demo }) => {
  useThemeFont(demo.theme);
  const { theme } = demo;
  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <div
        className="absolute left-0 top-0 overflow-hidden antialiased"
        style={{ width: DESIGN_WIDTH, height: DESIGN_HEIGHT, transform: `scale(${demo.width / DESIGN_WIDTH})`, transformOrigin: "0 0", fontFamily: `"${theme.fontFamily}", Inter, system-ui, sans-serif`, color: theme.text }}
      >
        <Canvas theme={theme} />
        <Sequence durationInFrames={demo.intro.frames} name="Intro">
          <Intro demo={demo} />
        </Sequence>
        {demo.scenes.map((scene) => (
          <Sequence key={scene.id + scene.from} from={scene.from} durationInFrames={scene.frames} name={scene.id}>
            <Scene scene={scene} demo={demo} />
          </Sequence>
        ))}
        <Sequence from={demo.outro.from} durationInFrames={demo.outro.frames} name="Outro">
          <Outro demo={demo} />
        </Sequence>
        <ChapterChips demo={demo} />
        {demo.auditBadge ? <AuditBadge text={demo.auditBadge} theme={theme} /> : null}
        <AudioLayer demo={demo} />
      </div>
    </AbsoluteFill>
  );
};
