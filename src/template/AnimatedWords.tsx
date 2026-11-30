import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./theme";

type Props = {
  readonly text: string;
  /** Frame (relative to the scene) when the first word starts appearing. */
  readonly delay?: number;
  /** Frames between consecutive words. */
  readonly stagger?: number;
  /** Words (exact match after trimming punctuation) drawn in the accent color. */
  readonly highlight?: string[];
  readonly highlightColor?: string;
  readonly style?: React.CSSProperties;
};

const stripPunctuation = (w: string) => w.replace(/[؟?!.,،:]/g, "");

// Word-by-word reveal. Arabic is animated per word (never per letter) so the
// letters stay joined, and the container is RTL so words keep their order.
export const AnimatedWords: React.FC<Props> = ({
  text,
  delay = 0,
  stagger = 4,
  highlight = [],
  highlightColor = theme.accent,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        color: theme.text,
        fontWeight: 800,
        lineHeight: 1.35,
        textAlign: "center",
        ...style,
      }}
    >
      {words.map((word, i) => {
        const p = spring({
          frame: frame - delay - i * stagger,
          fps,
          config: { damping: 200 },
        });
        const isHighlighted = highlight.includes(stripPunctuation(word));
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginInline: "0.14em",
              opacity: p,
              translate: `0 ${(1 - p) * 40}px`,
              filter: `blur(${(1 - p) * 8}px)`,
              color: isHighlighted ? highlightColor : undefined,
              textShadow: isHighlighted ? `0 0 40px ${highlightColor}66` : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
