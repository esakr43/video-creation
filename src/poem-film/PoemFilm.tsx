import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { buildShots, lineAt, totalSeconds } from "./shots";
import type { Interval, PoemFilmConfig, Shot, TimedLine } from "./types";

const AMIRI = "Amiri";
for (const weight of ["400", "700"]) {
  loadFont({
    family: AMIRI,
    url: staticFile(`fonts/amiri-arabic-${weight}-normal.woff2`),
    format: "woff2",
    weight,
  });
}

const FADE = 9; // frames of crossfade between shots
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------------------------------------------------------------------------
// One still, slowly moving like a camera, with optional hit effects.
// ---------------------------------------------------------------------------
const ShotView: React.FC<{ readonly shot: Shot; readonly index: number; readonly folder: string }> = ({
  shot,
  index,
  folder,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  const fadeIn = index === 0 ? 1 : interpolate(frame, [0, FADE], [0, 1], clamp);

  const move = shot.move ?? "in";
  const zoom = move === "out" ? interpolate(t, [0, 1], [1.16, 1.04]) : interpolate(t, [0, 1], [1.04, 1.16]);
  const pan = 40 * (t - 0.5) * 2;
  const tx = move === "left" ? -pan : move === "right" ? pan : 0;
  const ty = move === "up" ? -pan : move === "down" ? pan : 0;

  // Hit effects at the start of the shot.
  const hit = (FADE + 0.6 * fps - frame) / (0.6 * fps);
  const shake = shot.fx?.includes("shake") ? Math.max(0, Math.min(1, hit)) : 0;
  const sx = (random(`sx${index}-${frame}`) - 0.5) * 36 * shake;
  const sy = (random(`sy${index}-${frame}`) - 0.5) * 36 * shake;
  const flashColor = shot.fx?.includes("red") ? "#b00000" : shot.fx?.includes("white") ? "#fff6e0" : null;
  const flash = flashColor ? interpolate(frame, [FADE - 2, FADE + 12], [0.75, 0], clamp) : 0;

  return (
    <AbsoluteFill style={{ opacity: fadeIn, backgroundColor: "black", overflow: "hidden" }}>
      <Img
        src={staticFile(`${folder}/shots/${shot.img}.jpg`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          scale: String(zoom),
          translate: `${tx + sx}px ${ty + sy}px`,
        }}
      />
      {flashColor ? (
        <AbsoluteFill style={{ backgroundColor: flashColor, opacity: flash, mixBlendMode: "screen" }} />
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Atmosphere: drifting dust, vignette, film grain, gentle color grade.
// ---------------------------------------------------------------------------
const Dust: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(40).fill(0).map((_, i) => {
        const speed = 0.4 + random(`v${i}`) * 1.2;
        const x = ((random(`x${i}`) * width + frame * speed * 1.5) % (width + 40)) - 20;
        const y = (random(`y${i}`) * height - frame * speed * 0.6 + height * 4) % height;
        const size = 2 + random(`s${i}`) * 5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: "rgba(255, 230, 190, 0.55)",
              filter: "blur(1px)",
              opacity: 0.35 + 0.4 * Math.sin(frame / 20 + i),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Grade: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 6;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.75) 100%)" }}
      />
      <AbsoluteFill style={{ background: "rgba(120, 70, 20, 0.10)", mixBlendMode: "multiply" }} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.1, mixBlendMode: "overlay" }}>
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Poem subtitles: first half, then second half when it is recited.
// ---------------------------------------------------------------------------
const verseText: React.CSSProperties = {
  fontFamily: AMIRI,
  fontWeight: 700,
  fontSize: 62,
  lineHeight: 1.55,
  color: "#fff8ec",
  textAlign: "center",
  textShadow: "0 0 18px rgba(0,0,0,0.95), 0 3px 6px rgba(0,0,0,0.9)",
};

const Verse: React.FC<{ readonly line: TimedLine }> = ({ line }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const ajuzFrame = line.ajuzAt !== undefined ? (line.ajuzAt - line.start) * fps : 0;
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
  const inA = interpolate(frame, [0, 8], [0, 1], clamp);
  const inB = interpolate(frame, [ajuzFrame, ajuzFrame + 8], [0, 1], clamp);
  return (
    <AbsoluteFill
      dir="rtl"
      lang="ar"
      style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 400, paddingInline: 70 }}
    >
      <div
        style={{
          padding: "26px 40px",
          borderRadius: 24,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.0), rgba(0,0,0,0.45) 30%, rgba(0,0,0,0.45) 70%, rgba(0,0,0,0.0))",
          opacity: out,
        }}
      >
        <div style={{ ...verseText, opacity: inA, translate: `0 ${(1 - inA) * 14}px` }}>{line.sadr}</div>
        {line.ajuz ? (
          <div style={{ ...verseText, color: "#f3d9a4", opacity: inB, translate: `0 ${(1 - inB) * 14}px` }}>
            {line.ajuz}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Title at the end of the intro, and closing card.
// ---------------------------------------------------------------------------
const TitleCard: React.FC<{ readonly title: string; readonly subtitle: string }> = ({ title, subtitle }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const op = interpolate(frame, [0, 15, durationInFrames - 12, durationInFrames], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill dir="rtl" lang="ar" style={{ justifyContent: "center", alignItems: "center", opacity: op, gap: 18 }}>
      <AbsoluteFill style={{ background: "rgba(0,0,0,0.35)" }} />
      <div
        style={{
          ...verseText,
          fontSize: 112,
          color: "#f3d9a4",
          scale: String(interpolate(frame, [0, durationInFrames], [0.96, 1.04])),
        }}
      >
        {title}
      </div>
      <div style={{ ...verseText, fontSize: 48, fontWeight: 400 }}>{subtitle}</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Sound: narration, recitation, three music sections and a few effects.
// The music dips under speech (ducking) and the sections overlap at the
// narration -> recitation change so the film sounds like one piece.
// ---------------------------------------------------------------------------
const DUCK = 0.7; // about -3 dB while someone speaks
const DUCK_ATTACK = 0.2; // seconds the dip starts before speech
const DUCK_RELEASE = 0.6; // seconds the music takes to come back

/** Music gain at a moment of the video: 1 in silence, DUCK while someone speaks. */
const makeDuck = (speech: readonly Interval[]) => (t: number) => {
  let amount = 0;
  for (const [s, e] of speech) {
    if (t < s - DUCK_ATTACK || t > e + DUCK_RELEASE) continue;
    const a = t < s ? (t - (s - DUCK_ATTACK)) / DUCK_ATTACK : t > e ? 1 - (t - e) / DUCK_RELEASE : 1;
    amount = Math.max(amount, a);
    if (amount >= 1) break;
  }
  return 1 - (1 - DUCK) * amount;
};

const Sound: React.FC<{ readonly c: PoemFilmConfig }> = ({ c }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  const s = c.sound;
  const poemStart = c.recitation.start;
  const narrationEnd = c.narration.duration;
  const end = totalSeconds(c);
  const war = s.warLine < c.lines.length ? lineAt(c, s.warLine) : end;
  const griefStart = narrationEnd - 3;
  const duck = useMemo(
    () =>
      makeDuck([
        ...c.speech.narration,
        ...c.speech.recitation.map(([a, b]) => [poemStart + a, poemStart + b] as const),
      ]),
    [c.speech, poemStart],
  );
  const music = (from: number, curve: (t: number) => number) => (fr: number) => {
    const t = from + fr / fps;
    return curve(t) * duck(t);
  };
  const big = new Set(s.bigDrumLines);
  return (
    <>
      <Audio name="Narration" src={staticFile(c.narration.src)} />
      <Sequence from={f(poemStart)} name="Recitation">
        <Audio src={staticFile(c.recitation.src)} />
      </Sequence>
      <Audio
        name="Music: lament"
        src={staticFile(s.lament)}
        volume={music(0, (t) => interpolate(t, [0, 2, narrationEnd - 2, poemStart + 3], [0, 0.27, 0.27, 0], clamp))}
      />
      <Sequence from={f(griefStart)} name="Music: grief">
        <Audio
          src={staticFile(s.grief)}
          volume={music(griefStart, (t) =>
            interpolate(t, [griefStart, griefStart + 3, war - 1, war + 2], [0, 0.31, 0.31, 0], clamp),
          )}
        />
      </Sequence>
      <Sequence from={f(war - 1)} name="Music: war">
        <Audio
          src={staticFile(s.war)}
          volume={music(war - 1, (t) => interpolate(t, [war - 1, war + 2, end - 4, end], [0, 0.45, 0.58, 0], clamp))}
        />
      </Sequence>
      {s.wind ? (
        <Audio
          name="Wind"
          src={staticFile(s.wind)}
          volume={(fr) => interpolate(fr / fps, [0, 2, poemStart + 3, poemStart + 8], [0, 0.18, 0.18, 0], clamp)}
        />
      ) : null}
      {s.impact
        ? s.impacts.map((t) => (
            <Sequence key={t} from={f(t - 0.05)} durationInFrames={f(3)} name="Impact">
              <Audio src={staticFile(s.impact!)} volume={0.8} />
            </Sequence>
          ))
        : null}
      {/* War drums: a hit on every verse from the war line on, double hits on the big turns. */}
      {c.lines.slice(s.warLine).map((line, k) => {
        const i = k + s.warLine;
        return (
          <Sequence key={`drum${i}`} from={f(poemStart + line.start - 0.12)} durationInFrames={f(3.4)} name="War drum">
            <Audio src={staticFile(big.has(i) ? s.drumDouble : s.drum)} volume={big.has(i) ? 0.8 : 0.48} />
          </Sequence>
        );
      })}
      {s.whoosh
        ? s.whooshes.map((t) => (
            <Sequence key={t} from={f(t - 0.25)} durationInFrames={f(2)} name="Whoosh">
              <Audio src={staticFile(s.whoosh!)} volume={0.6} />
            </Sequence>
          ))
        : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// The film.
// ---------------------------------------------------------------------------
export const PoemFilm: React.FC<{ readonly config: PoemFilmConfig }> = ({ config: c }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  const shots = useMemo(() => buildShots(c), [c]);
  const poemStart = c.recitation.start;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {shots.map((shot, i) => {
        const from = Math.max(0, f(shot.start) - (i === 0 ? 0 : FADE));
        return (
          <Sequence key={`${shot.img}-${i}`} name={shot.img} from={from} durationInFrames={f(shot.end) - from}>
            <ShotView shot={shot} index={i} folder={c.folder} />
          </Sequence>
        );
      })}
      <Dust />
      <Grade />
      <Sequence from={f(c.title.at)} durationInFrames={f(poemStart - c.title.at + 0.6)} name="Title">
        <TitleCard title={c.title.text} subtitle={c.title.subtitle} />
      </Sequence>
      {c.lines.map((line, i) => (
        <Sequence
          key={i}
          name={`Verse ${i + 1}`}
          from={f(poemStart + line.start)}
          durationInFrames={f(line.end - line.start)}
        >
          <Verse line={line} />
        </Sequence>
      ))}
      <Sequence from={f(poemStart + c.recitation.duration - 0.3)} name="End card">
        <TitleCard title={c.endCard.text} subtitle={c.endCard.subtitle} />
      </Sequence>
      <Sound c={c} />
    </AbsoluteFill>
  );
};
