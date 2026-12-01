import type { Move, PoemFilmConfig, Shot } from "./types";

const MOVES: readonly Move[] = ["in", "left", "out", "right", "in", "up"];

export const totalSeconds = (c: PoemFilmConfig) => c.recitation.start + c.recitation.duration + c.outro;

/** Video second of verse `i`'s start. */
export const lineAt = (c: PoemFilmConfig, i: number) => c.recitation.start + c.lines[i].start;

/** Poem shots: the first image at the verse start, the second when the second half is recited. */
const poemShots = (c: PoemFilmConfig): Omit<Shot, "end">[] => {
  const violent = new Set(c.violent);
  const shots: Omit<Shot, "end">[] = [];
  c.lines.forEach((line, i) => {
    const imgs = c.poemImages[i];
    if (!imgs || imgs.length === 0) {
      throw new Error(`poemImages[${i}] is missing for verse "${line.sadr}"`);
    }
    const split = line.ajuzAt ?? (line.start + line.end) / 2;
    const parts = imgs.length === 1 ? [{ img: imgs[0], at: line.start }] : [
      { img: imgs[0], at: line.start },
      { img: imgs[1], at: split },
    ];
    parts.forEach((p, k) => {
      shots.push({
        img: p.img,
        start: c.recitation.start + p.at,
        move: MOVES[(i * 2 + k) % MOVES.length],
        fx: violent.has(p.img) ? ["shake"] : undefined,
      });
    });
  });
  return shots;
};

/** Every shot of the film with its end time (the next shot's start). */
export const buildShots = (c: PoemFilmConfig): Shot[] => {
  const shots = [...c.introShots, ...poemShots(c)];
  const end = totalSeconds(c);
  return shots.map((s, i) => ({ ...s, end: i < shots.length - 1 ? shots[i + 1].start : end }));
};

/** Every image file the film uses (handy to check that all shots exist). */
export const allImages = (c: PoemFilmConfig) => Array.from(new Set(buildShots(c).map((s) => s.img)));
