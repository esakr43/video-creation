import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../fonts";
import { safeArea, theme } from "./theme";

// Layout shell for a scene: centered column inside the safe area, plus an
// optional source line pinned near the bottom.
export const SceneFrame: React.FC<{
  readonly children: React.ReactNode;
  readonly source?: string;
  readonly gap?: number;
}> = ({ children, source, gap = 48 }) => {
  return (
    <AbsoluteFill
      dir="rtl"
      lang="ar"
      style={{
        fontFamily,
        paddingTop: safeArea.top,
        paddingBottom: safeArea.bottom,
        paddingInline: safeArea.sides,
        justifyContent: "center",
        alignItems: "center",
        gap,
      }}
    >
      {children}
      {source ? <SourceLine text={source} /> : null}
    </AbsoluteFill>
  );
};

const SourceLine: React.FC<{ readonly text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        bottom: safeArea.bottom - 120,
        insetInline: safeArea.sides,
        textAlign: "center",
        fontSize: 32,
        color: theme.muted,
        opacity: interpolate(frame, [1 * fps, 1.5 * fps], [0, 0.85], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      المصدر: {text}
    </div>
  );
};
