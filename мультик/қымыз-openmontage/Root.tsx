import { Composition } from "remotion";
import { Scene } from "./Composition";
export const Root: React.FC = () => (
  <Composition id="Qymyz" component={Scene} durationInFrames={900} fps={30} width={1080} height={1920} />
);
