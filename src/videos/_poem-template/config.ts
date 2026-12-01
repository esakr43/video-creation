// __TITLE__
// Everything the PoemFilm component needs for this video. Fill it in step by step
// (see .claude/skills/poem-film/SKILL.md). Times are seconds.
import type { PoemFilmConfig } from "../../poem-film/types";
import { LINES } from "./lines";
import speechJson from "./speech.json";

// Voice activity written by tools/poem-film/blend_audio.py.
const speech = speechJson as { narration: number[][]; recitation: number[][] };

const NARRATION_DURATION = 0; // length of public/__SLUG__/audio/narration.mp3
const POEM_START = NARRATION_DURATION + 0.6; // the recitation starts just after the narration

export const CONFIG: PoemFilmConfig = {
  folder: "__SLUG__",
  fps: 30,
  narration: { src: "__SLUG__/audio/narration.mp3", duration: NARRATION_DURATION },
  recitation: { src: "__SLUG__/audio/recitation.mp3", start: POEM_START, duration: 0 },
  outro: 3,

  // Intro: one shot per narration sentence, timed from the narration transcript.
  // fx: "shake" for hits, "red" flash for killing, "white" flash for a big reveal.
  introShots: [
    // { img: "i01-desert", start: 0, move: "in" },
  ],

  lines: LINES,
  // One or two images per verse: [first half, second half]. Must have one entry per verse.
  poemImages: [],
  violent: [],

  title: { text: "__TITLE__", subtitle: "__POET__", at: NARRATION_DURATION - 2.6 },
  endCard: { text: "__POET__", subtitle: "" },

  speech: {
    narration: speech.narration.map(([s, e]) => [s, e] as const),
    recitation: speech.recitation.map(([s, e]) => [s, e] as const),
  },

  sound: {
    lament: "__SLUG__/audio/m1-intro-lament.mp3",
    grief: "__SLUG__/audio/m2-poem-grief.mp3",
    war: "__SLUG__/audio/m3-poem-war.mp3",
    warLine: 0, // verse where the poem turns (war drums + war music start)
    bigDrumLines: [],
    drum: "__SLUG__/audio/sfx-drum-boom.mp3",
    drumDouble: "__SLUG__/audio/sfx-drum-double.mp3",
    wind: "__SLUG__/audio/sfx-wind.mp3",
    impact: "__SLUG__/audio/sfx-impact.mp3",
    whoosh: "__SLUG__/audio/sfx-whoosh.mp3",
    impacts: [],
    whooshes: [],
  },
};
