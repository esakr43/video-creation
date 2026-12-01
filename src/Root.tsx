import { Composition, Folder } from "remotion";
import "./fonts";
import { AI_JOBS_DURATION, AiJobsReel, FPS } from "./videos/AiJobsReel";
import { HarithVideo } from "./videos/harith/HarithVideo";
import { TOTAL_SECONDS } from "./videos/harith/shots";

export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="Reels">
      <Composition
        id="HarithVideo"
        component={HarithVideo}
        durationInFrames={Math.round(TOTAL_SECONDS * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AiJobsReel"
        component={AiJobsReel}
        durationInFrames={AI_JOBS_DURATION}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </Folder>
  );
};
