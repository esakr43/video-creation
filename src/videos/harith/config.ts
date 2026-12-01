// "قربا مربط النعامة": الحارث بن عبّاد في رثاء ابنه بجير.
// Everything the PoemFilm component needs for this video.
import type { PoemFilmConfig } from "../../poem-film/types";
import { LINES } from "./lines";
import speech from "./speech.json";

const NARRATION_DURATION = 79.02;
const POEM_START = 79.6;

export const HARITH: PoemFilmConfig = {
  folder: "harith",
  fps: 30,
  narration: { src: "audio/narration-blend.mp3", duration: NARRATION_DURATION },
  recitation: { src: "audio/recitation-blend.mp3", start: POEM_START, duration: 188.92 },
  outro: 3,

  // Intro: timed to the narration sentences (from a word-level transcript).
  introShots: [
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
  ],

  lines: LINES,
  // One or two images per verse (first half / second half).
  poemImages: [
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
  ],
  violent: ["p05a-clash", "s23-clash", "s17-fire", "w38-charge", "r03-hoof", "w34-arrows", "i17b-bujayr-falls"],

  title: { text: "قَرِّبا مَرْبَطَ النَّعامَةِ مِنّي", subtitle: "الحارث بن عبّاد", at: 76.4 },
  endCard: { text: "الحارث بن عبّاد", subtitle: "في رثاء ابنه بُجير" },

  speech: {
    narration: speech.narration.map(([s, e]) => [s, e] as const),
    recitation: speech.recitation.map(([s, e]) => [s, e] as const),
  },

  sound: {
    lament: "harith/audio/m1-intro-lament.mp3",
    grief: "harith/audio/m2-poem-grief.mp3",
    war: "harith/audio/m3-poem-war.mp3",
    warLine: 16, // first "قربا مربط النعامة"
    bigDrumLines: [16, 31],
    drum: "harith/audio/sfx-drum-boom.mp3",
    drumDouble: "harith/audio/sfx-drum-double.mp3",
    wind: "harith/audio/sfx-wind.mp3",
    impact: "harith/audio/sfx-impact.mp3",
    whoosh: "harith/audio/sfx-whoosh.mp3",
    impacts: [2.4, 55.6],
    whooshes: [54.0, 76.0, POEM_START + LINES[37].start],
  },
};
