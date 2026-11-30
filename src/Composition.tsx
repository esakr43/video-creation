import {
  AbsoluteFill,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "./fonts";

// Smoke test: short Arabic title card to confirm rendering, fonts and RTL work.
export const MyComposition = () => {
  return (
    <Composition
      id="MyComp"
      component={MyComponent}
      durationInFrames={90}
      fps={30}
      width={1280}
      height={720}
    />
  );
};

export const MyComponent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleIn = spring({ frame, fps, config: { damping: 200 } });
  const subtitleOpacity = interpolate(frame, [20, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0b1220",
        justifyContent: "center",
        alignItems: "center",
        direction: "rtl",
        fontFamily,
        color: "white",
      }}
    >
      <div
        style={{
          fontSize: 96,
          fontWeight: 700,
          transform: `translateY(${(1 - titleIn) * 60}px)`,
          opacity: titleIn,
        }}
      >
        أهلاً بيك في الاستوديو
      </div>
      <div
        style={{
          fontSize: 40,
          marginTop: 24,
          color: "#38bdf8",
          opacity: subtitleOpacity,
        }}
      >
        Remotion شغال تمام ✓
      </div>
    </AbsoluteFill>
  );
};
