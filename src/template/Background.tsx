import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./theme";

// Continuous backdrop that sits under all scenes: a slowly drifting grid and
// two soft glow orbs, so cuts between scenes don't reset the background.
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.background, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${theme.cardBorder} 1px, transparent 1px), linear-gradient(90deg, ${theme.cardBorder} 1px, transparent 1px)`,
          backgroundSize: "90px 90px",
          backgroundPosition: `0px ${t * 18}px`,
          opacity: 0.35,
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: theme.accent,
          filter: "blur(220px)",
          opacity: 0.22,
          left: -300,
          top: 200,
          translate: `${Math.sin(t * 0.6) * 120}px ${Math.cos(t * 0.4) * 160}px`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: theme.accent2,
          filter: "blur(220px)",
          opacity: 0.2,
          right: -300,
          bottom: 100,
          translate: `${Math.cos(t * 0.5) * 140}px ${Math.sin(t * 0.7) * 120}px`,
        }}
      />
    </AbsoluteFill>
  );
};

export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        right: 0,
        height: 10,
        width: `${(frame / (durationInFrames - 1)) * 100}%`,
        background: `linear-gradient(270deg, ${theme.accent}, ${theme.accent2})`,
        boxShadow: `0 0 24px ${theme.accent}`,
      }}
    />
  );
};
