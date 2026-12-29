"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import gsap from "gsap";
import type { SplitText } from "gsap/SplitText";
import { motion, type Variants } from "motion/react";
import Image from "next/image";
import { testimonialsData } from "../data";
import SectionTitle from "@/app/components/common/SectionTitle";
import SlideCount from "@/app/components/common/SlideCount";
import { textIn, textOut } from "@/app/components/common/textRoll";
import { useSwipe } from "@/app/components/common/useSwipe";

type Props = {
  data: typeof testimonialsData;
};

// seconds the line takes to fill, after which the next quote comes in
const STAY = 4;

// longer than its track by its faded tip, which is 38% of the track
const BAR = "absolute inset-y-0 left-0 w-[138%] bg-linear-to-r from-primary from-[72.5%] to-primary/0";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// the quote marks wipe down, the lines draw from their start
const wipe = (delay = 0): Variants => ({
  hidden: { clipPath: "inset(0% 0% 100% 0%)", y: -30 },
  show: { clipPath: "inset(0% 0% 0% 0%)", y: 0, transition: { duration: 1.2, delay, ease: [0.76, 0, 0.24, 1] } },
});
const draw = (axis: "scaleX" | "scaleY", delay = 0) =>
  ({
    hidden: { [axis]: 0 },
    show: { [axis]: 1, transition: { duration: 1.2, delay, ease: [0.76, 0, 0.24, 1] } },
  }) as Variants;

const Testimonials = ({ data }: Props) => {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  // held while the mouse is over the quote or the keyboard is in the section, so there is time to read
  const [held, setHeld] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const quotes = useRef<(HTMLQuoteElement | null)[]>([]);
  const authors = useRef<(HTMLDivElement | null)[]>([]);
  // the line that fills, and a copy that carries the filled part away while the next one already starts
  const bar = useRef<HTMLDivElement>(null);
  const lastBar = useRef<HTMLDivElement>(null);
  // the slide on screen, and which way the next change goes
  const shown = useRef(0);
  const direction = useRef(1);
  const entered = useRef(false);
  const change = useRef<gsap.core.Timeline | null>(null);
  const timer = useRef<gsap.core.Tween | null>(null);
  const total = data.items.length;

  const step = (dir: 1 | -1) => {
    if (total < 2) return;
    direction.current = dir;
    setActive((i) => (i + dir + total) % total);
  };
  const swipe = useSwipe(step);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "0px 0px -25% 0px" });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  // first entrance
  useEffect(() => {
    if (!inView || entered.current) return;
    entered.current = true;
    const [quote, author] = [quotes.current[shown.current], authors.current[shown.current]];
    if (!quote || !author) return;
    if (reducedMotion()) {
      gsap.set([quote, author], { autoAlpha: 1 });
      return;
    }
    const splits: SplitText[] = [];
    change.current = gsap
      .timeline({ onComplete: () => splits.forEach((split) => split.revert()) })
      .add(textIn(quote, 1, splits), 0.3)
      .add(textIn(author, 1, splits), 0.7);
  }, [inView]);

  // slide change
  useLayoutEffect(() => {
    const from = shown.current;
    if (from === active) return;
    shown.current = active;
    entered.current = true;
    // an entrance or a change still running jumps to its end first
    change.current?.progress(1);

    const [oldQuote, newQuote] = [quotes.current[from], quotes.current[active]];
    const [oldAuthor, newAuthor] = [authors.current[from], authors.current[active]];
    if (!oldQuote || !newQuote || !oldAuthor || !newAuthor) return;
    if (reducedMotion()) {
      gsap.set([oldQuote, oldAuthor], { autoAlpha: 0 });
      gsap.set([newQuote, newAuthor], { autoAlpha: 1 });
      return;
    }

    const dir = direction.current;
    const splits: SplitText[] = [];
    change.current = gsap
      .timeline({ onComplete: () => splits.forEach((split) => split.revert()) })
      .add(textOut(oldQuote, dir, splits), 0)
      .add(textOut(oldAuthor, dir, splits), 0.1)
      .add(textIn(newQuote, dir, splits), 0.5)
      .add(textIn(newAuthor, dir, splits), 0.7);
  }, [active]);

  // the line slides in along its track: its faded tip leads, and it is solid from end to end when the time is up;
  // then the next quote comes in
  useEffect(() => {
    const [line, last] = [bar.current, lastBar.current];
    if (total < 2 || !line || reducedMotion()) return;
    // x: 0 clears the shift in the markup, which gsap would read as pixels and add to its own
    const fill = gsap.fromTo(
      line,
      { x: 0, xPercent: -100 },
      {
        x: 0,
        xPercent: 0,
        duration: STAY,
        ease: "none",
        paused: true,
        onComplete: () => {
          direction.current = 1;
          setActive((active + 1) % total);
        },
      },
    );
    timer.current = fill;
    return () => {
      gsap.fromTo(last, { x: 0, xPercent: gsap.getProperty(line, "xPercent") }, { x: 0, xPercent: 100, duration: 0.6, ease: "power2.inOut", overwrite: true });
      fill.kill();
    };
  }, [active, total]);

  useEffect(() => {
    timer.current?.paused(!inView || held);
  }, [active, inView, held]);

  useEffect(
    () => () => {
      change.current?.kill();
    },
    [],
  );

  return (
    <section
      {...swipe}
      onFocus={(e: FocusEvent) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
      className="section-spacing touch-pan-y select-none"
    >
      <div className="container">
        <SectionTitle text={data.title} className="section-title" />

        {/* below lg: line and counter, the text, and the closing mark behind its end; from lg a mark stands on either side of the text */}
        <motion.div
          ref={contentRef}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "0px 0px -25% 0px" }}
          className="relative mt-[20px] grid grid-cols-[1fr_auto] [grid-template-areas:'line_count'_'quote_quote'_'author_author'] md:mt-50 lg:grid-cols-[23.66%_auto_1fr] lg:[grid-template-areas:'open_count_line'_'open_._quote'_'open_._author']"
        >
          <motion.div variants={wipe()} className="w-[44%] self-start [grid-area:open] max-lg:hidden">
            <Image src={data.marks.open} alt="" width={179} height={385} draggable={false} className="h-auto w-full" />
          </motion.div>
          <motion.div
            variants={wipe(0.3)}
            className="absolute top-0 right-0 -mt-[15px] w-[clamp(39.5px,39.5px+(100vw-420px)*7/604,46.5px)] [grid-area:author] lg:mt-100 lg:w-[7.57%] lg:[grid-area:quote]"
          >
            <Image src={data.marks.close} alt="" width={91} height={195} draggable={false} className="h-auto w-full" />
          </motion.div>

          <motion.span aria-hidden="true" variants={draw("scaleY", 0.1)} className="absolute inset-y-0 left-[23.66%] w-px origin-top bg-black/8 max-lg:hidden" />

          {/* also the button to the next quote, for those who can't swipe */}
          <button
            type="button"
            aria-label={`Next quote, showing ${active + 1} of ${total}`}
            onClick={() => step(1)}
            className="flex h-[26px] w-[4.16em] cursor-pointer items-center justify-center overflow-clip rounded-full bg-primary text-[12px] leading-none text-white [grid-area:count] md:h-[34px] md:text-[15px] lg:mt-30 lg:ml-40 lg:h-[clamp(36px,36px+(100vw-1024px)*6/896,42px)] lg:text-[clamp(15px,15px+(100vw-1024px)*3/896,18px)]"
          >
            <span className="whitespace-nowrap">
              <SlideCount active={active} total={total} totalClassName="max-lg:text-white/40" />
            </span>
          </button>

          <div className="relative mr-[25px] h-px self-center [grid-area:line] lg:mt-30 lg:mr-0 lg:ml-40 lg:w-[calc((100%-var(--space-40))*0.7505)]">
            <motion.span aria-hidden="true" variants={draw("scaleX", 0.2)} className="block h-full origin-left bg-black/10" />
            <div aria-hidden="true" className="absolute inset-x-0 -top-px h-[3px] overflow-hidden rounded-full">
              <div ref={lastBar} className={BAR} style={{ transform: "translateX(-100%)" }} />
              <div ref={bar} className={BAR} style={{ transform: "translateX(-100%)" }} />
            </div>
          </div>

          <div
            onPointerEnter={(e: PointerEvent) => e.pointerType === "mouse" && setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            className="relative mt-(--flow-20) grid [grid-area:quote] lg:mt-100 lg:ml-40 lg:max-w-[calc(100%-9vw-var(--space-40))]"
          >
            {data.items.map((item, i) => (
              <blockquote
                key={i}
                ref={(el) => {
                  quotes.current[i] = el;
                }}
                className="invisible max-w-[28.2em] text-[20px] leading-[1.2] text-black [grid-area:1/1] lg:text-[clamp(20px,20px+(100vw-1024px)*10/896,30px)] lg:leading-[1.33333]"
              >
                <p>{item.quote}</p>
              </blockquote>
            ))}
          </div>

          {/* its width follows the small text: 554px where that is 18px */}
          <div className="relative mt-[50px] grid py-[10px] text-[clamp(12px,12px+(100vw-420px)*3/604,15px)] [grid-area:author] lg:mt-80 lg:py-20 lg:ml-40 lg:w-[30.78em] lg:text-[clamp(15px,15px+(100vw-1024px)*3/896,18px)]">
            <motion.span aria-hidden="true" variants={draw("scaleX", 0.4)} className="absolute inset-x-0 top-0 h-px origin-left bg-black/8" />
            <motion.span aria-hidden="true" variants={draw("scaleX", 0.55)} className="absolute inset-x-0 bottom-0 h-px origin-left bg-black/8" />
            {data.items.map((item, i) => (
              <div
                key={i}
                ref={(el) => {
                  authors.current[i] = el;
                }}
                className="invisible [grid-area:1/1]"
              >
                <p className="text-[clamp(15px,15px+(100vw-420px)*5/348,20px)] leading-[1.2] text-black lg:text-subtitle-sm">{item.name}</p>
                <p className="mt-[5px] text-balance lg:mt-[10px] leading-[1.22222] text-secondary">
                  {/* the rule stays with the first part where the line is too narrow for both */}
                  <span className="whitespace-nowrap">
                    {item.role}
                    <span className="pr-[0.25em] pl-[0.5em]">|</span>
                  </span>{" "}
                  {item.place}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
