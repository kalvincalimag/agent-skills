import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { stageTransform, viewAt } from "../camera";
import type { ResolvedDemo, ResolvedScene } from "../model";
import { Callouts } from "./Callout";
import { ClipLayer } from "./ClipLayer";
import { Cursor } from "./Cursor";
import { SceneOverlays } from "./Overlays";
import { WindowFrame } from "./WindowFrame";

/** One scene: the primary window under the camera, other windows fixed on top, then the overlays. */
export const Scene: React.FC<{ scene: ResolvedScene; demo: ResolvedDemo }> = ({ scene, demo }) => {
  const frame = useCurrentFrame();
  const [primary, ...others] = scene.panels;
  if (!primary) return null;
  const transform = stageTransform(primary.content, viewAt(scene.camera, frame));
  const opacity = scene.fadeIn ? interpolate(frame, [0, scene.fadeIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill style={{ transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`, transformOrigin: "0 0" }}>
        <WindowFrame panel={primary} theme={demo.theme}>
          <ClipLayer panel={primary} segments={scene.segments} />
          {scene.cursor ? <Cursor track={scene.cursor} content={primary.content} theme={demo.theme} /> : null}
        </WindowFrame>
      </AbsoluteFill>
      {others.map((panel) => (
        <WindowFrame key={panel.sourceId} panel={panel} theme={demo.theme} raised>
          <ClipLayer panel={panel} segments={scene.segments} />
        </WindowFrame>
      ))}
      <Callouts callouts={scene.callouts} content={primary.content} transform={transform} theme={demo.theme} />
      <SceneOverlays scene={scene} demo={demo} />
    </AbsoluteFill>
  );
};
