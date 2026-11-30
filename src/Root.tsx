import { Composition, Folder } from "remotion";
import "./fonts";
import { AI_JOBS_DURATION, AiJobsReel, FPS } from "./videos/AiJobsReel";

export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="Reels">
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
