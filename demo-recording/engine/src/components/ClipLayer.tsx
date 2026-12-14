import { OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FPS, type Panel, type Segment } from "../model";

const fill: React.CSSProperties = { width: "100%", height: "100%", objectFit: "fill" };

const sourceFrame = (panel: Panel, sec: number) => Math.min(panel.lastFrame, Math.max(0, Math.round((sec - panel.offsetSec) * FPS)));

/** One video element per frame while the speed changes: Remotion's documented speed-ramp recipe. */
const EasedFrames: React.FC<{ panel: Panel; secs: number[] }> = ({ panel, secs }) => {
  const frame = useCurrentFrame();
  const sec = secs[Math.min(frame, secs.length - 1)] ?? 0;
  return (
    <Sequence from={frame}>
      <OffthreadVideo src={`${staticFile(panel.src)}#disable`} trimBefore={sourceFrame(panel, sec)} muted style={fill} />
    </Sequence>
  );
};

/** Plays a panel's source along the scene's shared-clock segments. */
export const ClipLayer: React.FC<{ panel: Panel; segments: Segment[] }> = ({ panel, segments }) => (
  <>
    {segments.map((segment) =>
      segment.kind === "steady" ? (
        <Sequence key={segment.from} from={segment.from} durationInFrames={segment.frames}>
          <OffthreadVideo src={staticFile(panel.src)} trimBefore={sourceFrame(panel, segment.startSec)} playbackRate={segment.speed} muted style={fill} />
        </Sequence>
      ) : (
        <Sequence key={segment.from} from={segment.from} durationInFrames={segment.secs.length}>
          <EasedFrames panel={panel} secs={segment.secs} />
        </Sequence>
      ),
    )}
  </>
);
