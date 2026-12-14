import "./index.css";
import { Composition, getInputProps } from "remotion";
import { Demo } from "./components/Demo";
import { FPS, type ResolvedDemo } from "./model";

/** One composition per cut, plus the audit, from the props the CLI resolved. */
export const Root: React.FC = () => {
  const { demos = [] } = getInputProps() as { demos?: ResolvedDemo[] };
  return (
    <>
      {demos.map((demo) => (
        <Composition key={demo.id} id={demo.id} component={Demo} durationInFrames={demo.frames} fps={FPS} width={demo.width} height={demo.height} defaultProps={{ demo }} />
      ))}
    </>
  );
};
