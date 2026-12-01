// A "poem film": a narrated story intro, then a recited poem with every verse on screen.
// Every video of this kind is one PoemFilmConfig; the PoemFilm component does the rest.

export type Fx = "shake" | "red" | "white";
export type Move = "in" | "out" | "left" | "right" | "up" | "down";
export type Interval = readonly [number, number];

/** One still image on the timeline, moved like a camera. */
export type Shot = {
  readonly img: string; // file name in public/<folder>/shots, without .jpg
  readonly start: number; // seconds on the video timeline
  readonly end: number;
  readonly move?: Move;
  readonly fx?: readonly Fx[];
};

/** One verse as recited: first half (sadr), second half (ajuz), in recitation-audio seconds. */
export type TimedLine = {
  readonly sadr: string;
  readonly ajuz: string;
  readonly start: number;
  readonly end: number;
  /** When the second half starts, if known. */
  readonly ajuzAt?: number;
};

export type PoemFilmConfig = {
  /** Sub-folder of public/ that holds shots/ for this video. */
  readonly folder: string;
  readonly fps: number;

  /** Narrated intro, starting at 0. Paths are relative to public/. */
  readonly narration: { readonly src: string; readonly duration: number };
  /** The recitation starts a little after the narration ends. */
  readonly recitation: { readonly src: string; readonly start: number; readonly duration: number };
  /** Seconds of end card after the recitation. */
  readonly outro: number;

  /** Intro shots, timed to the narration (video seconds). Ends are filled in automatically. */
  readonly introShots: readonly Omit<Shot, "end">[];
  /** Verses with their timing in the recitation audio. */
  readonly lines: readonly TimedLine[];
  /** One or two images per verse: [first half, second half]. */
  readonly poemImages: readonly (readonly string[])[];
  /** Poem images that get a camera shake. */
  readonly violent: readonly string[];

  /** Title over the last intro shot, and the closing card. */
  readonly title: { readonly text: string; readonly subtitle: string; readonly at: number };
  readonly endCard: { readonly text: string; readonly subtitle: string };

  /** Voice activity for ducking the music, in seconds of each voice file. */
  readonly speech: { readonly narration: readonly Interval[]; readonly recitation: readonly Interval[] };

  readonly sound: {
    /** Music under the intro, the sad part of the poem, and the war part. */
    readonly lament: string;
    readonly grief: string;
    readonly war: string;
    /** Index of the verse where the war music and the drums start. */
    readonly warLine: number;
    /** Verse indexes that get the big double drum hit (others from warLine get a single hit). */
    readonly bigDrumLines: readonly number[];
    readonly drum: string;
    readonly drumDouble: string;
    readonly wind?: string;
    readonly impact?: string;
    readonly whoosh?: string;
    /** Video seconds of impact and whoosh effects. */
    readonly impacts: readonly number[];
    readonly whooshes: readonly number[];
  };
};
