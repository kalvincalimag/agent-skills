// Optional sound: voice-over clips, click and whoosh effects, and a bed ducked under the voice.
import { Audio, Sequence, staticFile } from "remotion";
import type { ResolvedDemo } from "../model";

const CLICK_VOLUME = 0.126; // -18 dB
const WHOOSH_VOLUME = 0.063; // -24 dB
const DUCKED = 0.35;

export const AudioLayer: React.FC<{ demo: ResolvedDemo }> = ({ demo }) => {
  const voiced = demo.scenes.filter((scene) => scene.voice);
  const underVoice = (frame: number) => voiced.some((scene) => frame >= scene.from && frame < scene.from + scene.frames);
  return (
    <>
      {voiced.map((scene) => (
        <Sequence key={`voice-${scene.id}`} from={scene.from} durationInFrames={scene.frames}>
          <Audio src={staticFile(scene.voice!.src)} />
        </Sequence>
      ))}
      {demo.sfx
        ? demo.scenes.flatMap((scene) => [
          ...scene.clickSounds.map((frame) => (
            <Sequence key={`click-${scene.id}-${frame}`} from={scene.from + frame} durationInFrames={30}>
              <Audio src={staticFile("sfx/click.wav")} volume={CLICK_VOLUME} />
            </Sequence>
          )),
          ...scene.whooshSounds.map((frame) => (
            <Sequence key={`whoosh-${scene.id}-${frame}`} from={scene.from + frame} durationInFrames={40}>
              <Audio src={staticFile("sfx/whoosh.wav")} volume={WHOOSH_VOLUME} />
            </Sequence>
          )),
        ])
        : null}
      {demo.bed ? <Audio src={staticFile(demo.bed.src)} loop volume={(frame) => demo.bed!.volume * (underVoice(frame) ? DUCKED : 1)} /> : null}
    </>
  );
};
