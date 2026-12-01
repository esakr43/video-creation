import { LINES } from "./lines";

// Visual effects a shot can carry on top of the slow camera move.
export type Fx = "shake" | "red" | "white";
export type Move = "in" | "out" | "left" | "right" | "up" | "down";

export type Shot = {
  readonly img: string; // file name in public/harith/shots (without .jpg)
  readonly start: number; // seconds on the video timeline
  readonly end: number;
  readonly move?: Move;
  readonly fx?: readonly Fx[];
};

// Intro narration plays from 0. The recitation starts right after it.
export const NARRATION_DURATION = 79.02;
export const POEM_START = 79.6;
export const POEM_DURATION = 188.92;
export const OUTRO = 3;
export const TOTAL_SECONDS = POEM_START + POEM_DURATION + OUTRO;

// Intro: timed to the narration sentences (from a word-level transcript).
const INTRO: readonly Omit<Shot, "end">[] = [
  { img: "i01-desert", start: 0, move: "in" },
  { img: "i03-jassas", start: 2.4, move: "out", fx: ["shake", "red"] },
  { img: "i04-kulayb-dead", start: 5.2, move: "down" },
  { img: "i02b-basus", start: 7.1, move: "in" },
  { img: "i05b-muhalhil-oath", start: 9.9, move: "in" },
  { img: "i06-armies", start: 14.9, move: "left", fx: ["shake"] },
  { img: "i07-years", start: 20.5, move: "right" },
  { img: "i08-harith-tent", start: 22.5, move: "in" },
  { img: "i09-harith-speaks", start: 28.4, move: "in" },
  { img: "i10-muhalhil-rampage", start: 31.9, move: "left", fx: ["shake"] },
  { img: "i11-graves", start: 36.1, move: "up" },
  { img: "i12b-farewell", start: 39.3, move: "in" },
  { img: "i13-bujayr-rides", start: 42.2, move: "out" },
  { img: "i14-bujayr-message", start: 45.1, move: "in" },
  { img: "i15-muhalhil-draws", start: 52.1, move: "in" },
  { img: "i16b-sandal", start: 54.0, move: "in", fx: ["shake"] },
  { img: "i17b-bujayr-falls", start: 55.6, move: "out", fx: ["shake", "red"] },
  { img: "i19-messenger", start: 56.8, move: "in" },
  { img: "i18-harith-tear", start: 59.0, move: "in" },
  { img: "i19-messenger", start: 64.3, move: "out" },
  { img: "i16b-sandal", start: 66.5, move: "in" },
  { img: "i20-harith-rage", start: 68.8, move: "in", fx: ["shake"] },
  { img: "i21-harith-rises", start: 73.5, move: "up", fx: ["shake"] },
  { img: "naama-c", start: 76.0, move: "in", fx: ["shake", "white"] },
];

// Poem: one or two images per verse (first half / second half).
const POEM_IMAGES: readonly (readonly string[])[] = [
  ["p01a-ruins", "p01b-dawn"],
  ["p02-funeral"],
  ["p03a-mother", "p03b-water"],
  ["p04a-harith-chest", "p04b-bujayr-cavalry"],
  ["p05a-clash", "p05b-women"],
  ["p06-calling"],
  ["p07-grave"],
  ["p08a-tear", "p08b-spears"],
  ["p09-camels"],
  ["s28-portrait", "p10-riders"],
  ["p11-sky", "i20-harith-rage"],
  ["i08-harith-tent", "p12-raid"],
  ["p13-forelock", "i17b-bujayr-falls"],
  ["i16b-sandal", "p14-fist"],
  ["p15a-warning", "p15b-cup"],
  ["p16-shroud"],
  // "قربا مربط النعامة مني": al-Naama gets ready a step further each time.
  ["r01-untie", "s17-fire"],
  ["naama-a", "s18-hilt"],
  ["r03-hoof", "s19-wailing"],
  ["r04-stroke", "s20-spears"],
  ["r05-saddle", "s21-nightride"],
  ["r06-moon", "s22-sleepless"],
  ["r07-bridle", "s23-clash"],
  ["naama-d", "s24-elders"],
  ["r09-eye", "p14-fist"],
  ["r10-mane", "s26-banners"],
  ["naama-b", "s27-captives"],
  ["r12-hand-saddle", "s28-portrait"],
  ["naama-c", "i16b-sandal"],
  ["r14-mount", "p08a-tear"],
  ["r15-ride", "p04b-bujayr-cavalry"],
  ["i21-harith-rises"],
  ["r06-moon", "p05a-clash"],
  ["s18-hilt", "w34-arrows"],
  ["w35-swords", "s23-clash"],
  ["w36-tribes"],
  ["w37-enemy"],
  ["w38-charge"],
];

const VIOLENT = new Set(["p05a-clash", "s23-clash", "s17-fire", "w38-charge", "r03-hoof", "w34-arrows", "i17b-bujayr-falls"]);
const MOVES: readonly Move[] = ["in", "left", "out", "right", "in", "up"];

const poemShots = (): Shot[] => {
  const shots: Shot[] = [];
  LINES.forEach((line, i) => {
    const imgs = POEM_IMAGES[i];
    const split = line.ajuzAt ?? (line.start + line.end) / 2;
    const parts =
      imgs.length === 1
        ? [{ img: imgs[0], start: line.start }]
        : [
            { img: imgs[0], start: line.start },
            { img: imgs[1], start: split },
          ];
    parts.forEach((p, k) => {
      shots.push({
        img: p.img,
        start: POEM_START + p.start,
        end: 0,
        move: MOVES[(i * 2 + k) % MOVES.length],
        fx: VIOLENT.has(p.img) ? ["shake"] : undefined,
      });
    });
  });
  return shots;
};

const withEnds = (shots: Omit<Shot, "end">[], finalEnd: number): Shot[] =>
  shots.map((s, i) => ({ ...s, end: i < shots.length - 1 ? shots[i + 1].start : finalEnd }));

export const SHOTS: readonly Shot[] = withEnds(
  [...INTRO.map((s) => ({ ...s })), ...poemShots()],
  TOTAL_SECONDS,
);

export const ALL_IMAGES = Array.from(new Set(SHOTS.map((s) => s.img)));
