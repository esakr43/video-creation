import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AnimatedWords } from "./AnimatedWords";
import { SceneFrame } from "./SceneFrame";
import { theme } from "./theme";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// ---------------------------------------------------------------------------
// Headline: one or more lines that reveal word by word.
// ---------------------------------------------------------------------------
export type HeadlineLine = {
  readonly text: string;
  readonly highlight?: string[];
  readonly size?: number;
  readonly color?: string;
  /** Seconds after the scene starts. */
  readonly at?: number;
};

export const HeadlineScene: React.FC<{ readonly lines: HeadlineLine[] }> = ({
  lines,
}) => {
  const { fps } = useVideoConfig();
  return (
    <SceneFrame gap={36}>
      {lines.map((line, i) => (
        <AnimatedWords
          key={i}
          text={line.text}
          highlight={line.highlight}
          delay={Math.round((line.at ?? 0) * fps)}
          style={{ fontSize: line.size ?? 112, color: line.color ?? theme.text }}
        />
      ))}
    </SceneFrame>
  );
};

// ---------------------------------------------------------------------------
// Big number that counts up, with a label under it.
// ---------------------------------------------------------------------------
export const StatScene: React.FC<{
  readonly value: number;
  readonly prefix?: string;
  readonly suffix?: string;
  readonly label: string;
  readonly highlight?: string[];
  readonly source?: string;
  readonly color?: string;
}> = ({ value, prefix = "", suffix = "", label, highlight, source, color = theme.accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  return (
    <SceneFrame source={source}>
      <div
        dir="ltr"
        style={{
          fontSize: 300,
          fontWeight: 900,
          lineHeight: 1,
          color,
          textShadow: `0 0 80px ${color}88`,
          scale: interpolate(pop, [0, 1], [0.6, 1]),
          opacity: interpolate(frame, [0, 0.3 * fps], [0, 1], clamp),
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {prefix}
        {Math.round(
          interpolate(frame, [0, 1.2 * fps], [0, value], {
            ...clamp,
            easing: Easing.out(Easing.cubic),
          }),
        )}
        {suffix}
      </div>
      <AnimatedWords
        text={label}
        highlight={highlight}
        delay={Math.round(0.8 * fps)}
        style={{ fontSize: 64, fontWeight: 700 }}
      />
    </SceneFrame>
  );
};

// ---------------------------------------------------------------------------
// Two stacked cards: what's going down vs. what's going up.
// ---------------------------------------------------------------------------
type CompareCard = {
  readonly title: string;
  readonly items: string[];
  readonly color: string;
  readonly trend: "down" | "up";
};

export const CompareScene: React.FC<{
  readonly top: CompareCard;
  readonly bottom: CompareCard;
  readonly source?: string;
}> = ({ top, bottom, source }) => {
  const { fps } = useVideoConfig();
  return (
    <SceneFrame source={source} gap={56}>
      <TrendCard card={top} delay={0} />
      <TrendCard card={bottom} delay={Math.round(3.2 * fps)} />
    </SceneFrame>
  );
};

const TrendCard: React.FC<{ readonly card: CompareCard; readonly delay: number }> = ({
  card,
  delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - delay, fps, config: { damping: 200 } });

  return (
    <div
      style={{
        width: "100%",
        padding: "44px 56px",
        borderRadius: 44,
        background: theme.card,
        border: `2px solid ${card.color}55`,
        boxShadow: `0 0 60px ${card.color}22`,
        opacity: enter,
        translate: `0 ${(1 - enter) * 80}px`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          fontSize: 64,
          fontWeight: 800,
          color: card.color,
          marginBottom: 28,
        }}
      >
        <TrendArrow direction={card.trend} color={card.color} />
        {card.title}
      </div>
      {card.items.map((item, i) => {
        const itemStart = delay + Math.round((0.5 + i * 0.45) * fps);
        const p = spring({ frame: frame - itemStart, fps, config: { damping: 200 } });
        const strike = interpolate(
          frame,
          [itemStart + 0.5 * fps, itemStart + 0.9 * fps],
          [0, 100],
          { ...clamp, easing: Easing.out(Easing.cubic) },
        );
        return (
          <div
            key={item}
            style={{
              position: "relative",
              width: "fit-content",
              fontSize: 52,
              fontWeight: 600,
              color: card.trend === "down" ? theme.muted : theme.text,
              padding: "8px 0",
              opacity: p,
              translate: `${(1 - p) * -60}px 0`,
            }}
          >
            {item}
            {card.trend === "down" ? (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "54%",
                  height: 5,
                  borderRadius: 3,
                  width: `${strike}%`,
                  background: card.color,
                }}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const TrendArrow: React.FC<{ readonly direction: "up" | "down"; readonly color: string }> = ({
  direction,
  color,
}) => (
  <svg width="64" height="64" viewBox="0 0 24 24" style={{ rotate: direction === "down" ? "180deg" : "0deg" }}>
    <path
      d="M12 4l7 8h-4.5v8h-5v-8H5z"
      fill={color}
    />
  </svg>
);

// ---------------------------------------------------------------------------
// Two horizontal bars compared, then a result line.
// ---------------------------------------------------------------------------
type Bar = {
  readonly value: number;
  readonly unit: string;
  readonly label: string;
  readonly color: string;
};

export const BarsScene: React.FC<{
  readonly title: string;
  readonly bars: [Bar, Bar];
  readonly result: string;
  readonly resultHighlight?: string[];
  readonly source?: string;
}> = ({ title, bars, result, resultHighlight, source }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const max = Math.max(...bars.map((b) => b.value));

  return (
    <SceneFrame source={source} gap={60}>
      <AnimatedWords text={title} style={{ fontSize: 84 }} />
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 52 }}>
        {bars.map((bar, i) => {
          const start = Math.round((0.6 + i * 0.7) * fps);
          const grow = interpolate(frame, [start, start + 1.1 * fps], [0, 1], {
            ...clamp,
            easing: Easing.out(Easing.cubic),
          });
          return (
            <div key={bar.label} style={{ opacity: interpolate(frame, [start, start + 8], [0, 1], clamp) }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  fontSize: 50,
                  fontWeight: 700,
                  color: theme.text,
                  marginBottom: 16,
                }}
              >
                <span>{bar.label}</span>
                {/* Flex keeps "number then unit" in RTL order without relying on bidi. */}
                <span style={{ display: "flex", gap: 14, color: bar.color, fontSize: 64, fontWeight: 900 }}>
                  <span>{Math.round(bar.value * grow)}</span>
                  <span>{bar.unit}</span>
                </span>
              </div>
              <div style={{ height: 48, borderRadius: 24, background: theme.card, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${(bar.value / max) * 100 * grow}%`,
                    borderRadius: 24,
                    background: bar.color,
                    boxShadow: `0 0 40px ${bar.color}`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <AnimatedWords
        text={result}
        highlight={resultHighlight}
        highlightColor={theme.success}
        delay={Math.round(2.6 * fps)}
        style={{ fontSize: 66 }}
      />
    </SceneFrame>
  );
};

// ---------------------------------------------------------------------------
// Numbered list (e.g. "top 3 skills").
// ---------------------------------------------------------------------------
export const ListScene: React.FC<{
  readonly title: string;
  readonly titleHighlight?: string[];
  readonly items: { readonly title: string; readonly detail?: string }[];
  /** Seconds between items. */
  readonly spacing?: number;
}> = ({ title, titleHighlight, items, spacing = 1.9 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <SceneFrame gap={64}>
      <AnimatedWords text={title} highlight={titleHighlight} style={{ fontSize: 96 }} />
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 44 }}>
        {items.map((item, i) => {
          const start = Math.round((0.9 + i * spacing) * fps);
          const p = spring({ frame: frame - start, fps, config: { damping: 200 } });
          const badge = spring({ frame: frame - start, fps, config: { damping: 10, stiffness: 160 } });
          return (
            <div
              key={item.title}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 36,
                padding: "36px 40px",
                borderRadius: 40,
                background: theme.card,
                border: `2px solid ${theme.cardBorder}`,
                opacity: p,
                translate: `${(1 - p) * -100}px 0`,
              }}
            >
              <div
                style={{
                  flexShrink: 0,
                  width: 110,
                  height: 110,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 64,
                  fontWeight: 900,
                  color: theme.background,
                  background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})`,
                  boxShadow: `0 0 40px ${theme.accent}88`,
                  scale: badge,
                }}
              >
                {i + 1}
              </div>
              <div>
                <div style={{ fontSize: 58, fontWeight: 800, color: theme.text, lineHeight: 1.3 }}>
                  {item.title}
                </div>
                {item.detail ? (
                  <div style={{ fontSize: 40, fontWeight: 500, color: theme.muted, marginTop: 6 }}>
                    {item.detail}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </SceneFrame>
  );
};

// ---------------------------------------------------------------------------
// Closing call to action with a pulsing pill.
// ---------------------------------------------------------------------------
export const CTAScene: React.FC<{
  readonly headline: string;
  readonly highlight?: string[];
  readonly action: string;
}> = ({ headline, highlight, action }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - Math.round(0.9 * fps), fps, config: { damping: 12 } });
  const pulse = 1 + Math.sin((frame / fps) * Math.PI * 2 * 0.9) * 0.035;

  return (
    <SceneFrame gap={80}>
      <AnimatedWords text={headline} highlight={highlight} style={{ fontSize: 128 }} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          padding: "34px 64px",
          borderRadius: 999,
          fontSize: 56,
          fontWeight: 800,
          color: theme.background,
          background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})`,
          boxShadow: `0 0 70px ${theme.accent}99`,
          opacity: enter,
          scale: enter * pulse,
        }}
      >
        <svg width="56" height="56" viewBox="0 0 24 24">
          <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" fill={theme.background} />
        </svg>
        {action}
      </div>
    </SceneFrame>
  );
};
