import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

// for texts that swap in a slider: the lines of each child roll in from behind their own edge, upwards going forward and
// downwards going back (dir 1 / -1). split into lines only while it moves, so the text wraps freely the rest of the time:
// the splits are added to the list passed in, to be reverted once the animation is over
const textLines = (text: HTMLElement, splits: SplitText[]) =>
  [...text.children].map((el) => {
    const split = SplitText.create(el, { type: "lines", mask: "lines" });
    splits.push(split);
    return split.lines;
  });

export const textIn = (text: HTMLElement, dir: number, splits: SplitText[]) => {
  const tl = gsap.timeline().set(text, { autoAlpha: 1 });
  textLines(text, splits).forEach((lines, i) => {
    tl.fromTo(lines, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.08 * dir }, i * 0.12);
  });
  return tl;
};

export const textOut = (text: HTMLElement, dir: number, splits: SplitText[]) => {
  const tl = gsap.timeline();
  textLines(text, splits).forEach((lines, i) => {
    tl.to(lines, { yPercent: -110 * dir, duration: 0.4, ease: "power3.in", stagger: 0.04 * dir }, i * 0.05);
  });
  return tl.set(text, { autoAlpha: 0 });
};
