import { Composition, Folder } from "remotion";
import "./fonts";
import { PoemFilm } from "./poem-film/PoemFilm";
import { totalSeconds } from "./poem-film/shots";
import { AI_JOBS_DURATION, AiJobsReel, FPS } from "./videos/AiJobsReel";
import { HARITH } from "./videos/harith/config";
// poem-film imports: new videos are added above this line

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Poem films: a narrated story intro, then the recited poem with every verse on screen. */}
      <Folder name="PoemFilms">
        <Composition
          id="HarithVideo"
          component={PoemFilm}
          defaultProps={{ config: HARITH }}
          durationInFrames={Math.round(totalSeconds(HARITH) * HARITH.fps)}
          fps={HARITH.fps}
          width={1080}
          height={1920}
        />
        {/* poem-film compositions: new videos are added above this line */}
      </Folder>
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
    </>
  );
};
