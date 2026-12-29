"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import Image from "next/image";
import { highlightsData } from "../data";
import NavButton from "@/app/components/common/NavButton";

gsap.registerPlugin(SplitText);

type Props = {
  data: typeof highlightsData;
};

const pad = (n: number) => String(n).padStart(2, "0");

// how far a finger or the mouse has to travel sideways to change the slide
const SWIPE = 50;
// extra width of the sweeping layer that holds its soft edge, as a share of the picture's width
const EDGE_ROOM = 0.8;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// text rolls in from behind its own lines: upwards going forward, downwards going back (dir 1 / -1)
const titleIn = (title: HTMLElement, dir: number) => {
  const tint = getComputedStyle(title).getPropertyValue("--primary-light").trim();
  return gsap
    .timeline()
    .set(title, { autoAlpha: 1 })
    .fromTo(
      title.querySelectorAll("[data-char]"),
      { yPercent: 110 * dir, color: tint },
      { yPercent: 0, color: "#ffffff", duration: 0.9, ease: "power4.out", stagger: { amount: 0.35 }, clearProps: "transform,color" },
    );
};

const titleOut = (title: HTMLElement, dir: number) =>
  gsap
    .timeline()
    .to(title.querySelectorAll("[data-char]"), { yPercent: -110 * dir, duration: 0.45, ease: "power3.in", stagger: { amount: 0.12 } })
    .set(title, { autoAlpha: 0 });

// split into lines only while it moves, so the text wraps freely the rest of the time
const textLines = (text: HTMLElement, splits: SplitText[]) =>
  [...text.children].map((el) => {
    const split = SplitText.create(el, { type: "lines", mask: "lines" });
    splits.push(split);
    return split.lines;
  });

const textIn = (text: HTMLElement, dir: number, splits: SplitText[]) => {
  const tl = gsap.timeline().set(text, { autoAlpha: 1 });
  textLines(text, splits).forEach((lines, i) => {
    tl.fromTo(lines, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.08 * dir }, i * 0.12);
  });
  return tl;
};

const textOut = (text: HTMLElement, dir: number, splits: SplitText[]) => {
  const tl = gsap.timeline();
  textLines(text, splits).forEach((lines, i) => {
    tl.to(lines, { yPercent: -110 * dir, duration: 0.4, ease: "power3.in", stagger: 0.04 * dir }, i * 0.05);
  });
  return tl.set(text, { autoAlpha: 0 });
};

// the next video sweeps in over the last one behind a soft slanted edge and settles from a slight zoom, while the last one drifts off.
// the soft edge is a fixed mask on a layer wider than the picture: the layer slides in while the picture inside slides back by as much,
// so the picture stands still and only transforms change from frame to frame
const videoChange = (from: HTMLElement, to: HTMLElement, dir: number) => {
  const side = dir > 0 ? "left" : "right";
  const frame = to.firstElementChild!;
  const width = 1 + EDGE_ROOM;
  return gsap
    .timeline()
    .set(from, { zIndex: 1 }, 0)
    .set(to, { zIndex: 2, opacity: 1, [side]: `${-EDGE_ROOM * 100}%`, maskImage: `linear-gradient(${dir > 0 ? 100 : 260}deg, transparent, #000 25%)`, willChange: "transform" }, 0)
    .set(frame, { [side]: `${(EDGE_ROOM / width) * 100}%`, willChange: "transform" }, 0)
    .fromTo(to, { xPercent: 100 * dir }, { xPercent: 0, duration: 1.4, ease: "power2.inOut" }, 0)
    .fromTo(frame, { xPercent: -100 * width * dir }, { xPercent: 0, duration: 1.4, ease: "power2.inOut" }, 0)
    .fromTo(frame.firstElementChild, { scale: 1.2 }, { scale: 1, duration: 1.8, ease: "power3.out", clearProps: "transform" }, 0)
    .fromTo(from.querySelector("[data-media]"), { scale: 1, xPercent: 0 }, { scale: 1.1, xPercent: -5 * dir, duration: 1.4, ease: "power2.inOut", clearProps: "transform" }, 0)
    .set(from, { opacity: 0, clearProps: "zIndex" }, 1.4)
    .set([to, frame], { clearProps: `${side},maskImage,transform,willChange` }, 1.4);
};

const Highlights = ({ data }: Props) => {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  // stays true once the section has first been on screen, so the sources are only attached (and downloaded) from then on
  const [armed, setArmed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const titles = useRef<(HTMLHeadingElement | null)[]>([]);
  const texts = useRef<(HTMLDivElement | null)[]>([]);
  const bar = useRef<HTMLDivElement>(null);
  // the slide on screen, and which way the next change goes
  const shown = useRef(0);
  const direction = useRef(1);
  // the title and the text make their first entrance as each is scrolled to
  const entered = useRef({ title: false, text: false });
  const entrances = useRef<gsap.core.Timeline[]>([]);
  const change = useRef<gsap.core.Timeline | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const total = data.slides.length;

  const go = (index: number, dir: number) => {
    if (index < 0 || index >= total || index === active) return;
    direction.current = dir;
    setActive(index);
  };

  // only play while the section is actually on screen, so the video isn't downloaded on page load.
  // also checks nothing covers it, so it never plays hidden behind an overlay such as the intro
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let frame = 0;
    const check = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const top = Math.max(rect.top, 0);
      const bottom = Math.min(rect.bottom, window.innerHeight);
      const visible =
        bottom > top &&
        [bottom - 1, (top + bottom) / 2].some((y) => {
          const hit = document.elementFromPoint(window.innerWidth / 2, y);
          return !!hit && section.contains(hit);
        });
      setInView(visible);
      if (visible) setArmed(true);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
      } else {
        window.removeEventListener("scroll", onScroll);
        setInView(false);
      }
    });
    observer.observe(section);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // first entrance
  useEffect(() => {
    if (!armed) return;
    const i = shown.current;
    const splits: SplitText[] = [];
    const play = (part: "title" | "text") => {
      if (entered.current[part]) return;
      entered.current[part] = true;
      const el = part === "title" ? titles.current[i] : texts.current[i];
      if (!el) return;
      if (reducedMotion()) gsap.set(el, { autoAlpha: 1 });
      else if (part === "title") entrances.current.push(titleIn(el, 1));
      else entrances.current.push(textIn(el, 1, splits).eventCallback("onComplete", () => splits.forEach((split) => split.revert())));
    };
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          play(entry.target === titles.current[i] ? "title" : "text");
        }),
      { rootMargin: "0px 0px -15% 0px" },
    );
    [titles.current[i], texts.current[i]].forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [armed]);

  // slide change
  useLayoutEffect(() => {
    const from = shown.current;
    if (from === active) return;
    shown.current = active;
    entered.current = { title: true, text: true };
    // an entrance or a change still running jumps to its end first
    entrances.current.forEach((tl) => tl.progress(1));
    entrances.current = [];
    change.current?.progress(1);

    const [oldLayer, newLayer] = [layers.current[from], layers.current[active]];
    const [oldTitle, newTitle] = [titles.current[from], titles.current[active]];
    const [oldText, newText] = [texts.current[from], texts.current[active]];
    const oldVideo = videos.current[from];
    if (!oldLayer || !newLayer || !oldTitle || !newTitle || !oldText || !newText) return;

    if (reducedMotion()) {
      gsap.set([oldTitle, oldText], { autoAlpha: 0 });
      gsap.set([newTitle, newText], { autoAlpha: 1 });
      gsap.set(oldLayer, { opacity: 0 });
      gsap.set(newLayer, { opacity: 1 });
      oldVideo?.pause();
      return;
    }

    // held on its last frame while it drifts off: two playing videos moving at once drop the frame rate
    oldVideo?.pause();
    const dir = direction.current;
    const splits: SplitText[] = [];
    change.current = gsap
      .timeline({
        onComplete: () => {
          splits.forEach((split) => split.revert());
          gsap.set(oldTitle.querySelectorAll("[data-char]"), { clearProps: "transform,color" });
          change.current = null;
        },
      })
      .add(videoChange(oldLayer, newLayer, dir), 0)
      .to(bar.current, { scaleX: 0, transformOrigin: "100% 50%", duration: 0.5, ease: "power3.inOut", onComplete: () => void gsap.set(bar.current, { transformOrigin: "0% 50%" }) }, 0)
      .add(titleOut(oldTitle, dir), 0)
      .add(textOut(oldText, dir, splits), 0.05)
      .add(titleIn(newTitle, dir), 0.45)
      .add(textIn(newText, dir, splits), 0.6);
  }, [active]);

  useEffect(
    () => () => {
      entrances.current.forEach((tl) => tl.kill());
      change.current?.kill();
    },
    [],
  );

  // a new slide starts its video from the beginning
  useEffect(() => {
    const video = videos.current[active];
    if (video) video.currentTime = 0;
  }, [active]);

  // play the active video while in view and fill the line with its progress; pause and stop the loop when out of view
  useEffect(() => {
    const video = videos.current[active];
    if (!video) return;
    if (!inView) {
      video.pause();
      return;
    }
    video.play().catch(() => {});

    let frame: number;
    const tick = () => {
      if (video.duration && bar.current && !gsap.isTweening(bar.current)) {
        gsap.set(bar.current, { scaleX: video.currentTime / video.duration });
      }
      frame = requestAnimationFrame(tick);
    };
    tick();

    return () => cancelAnimationFrame(frame);
  }, [active, inView]);

  const onPointerDown = (e: PointerEvent) => {
    swipe.current = e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (!swipe.current) return;
    const dx = e.clientX - swipe.current.x;
    const dy = e.clientY - swipe.current.y;
    swipe.current = null;
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy)) return;
    const dir = dx < 0 ? 1 : -1;
    go(active + dir, dir);
  };

  return (
    <section
      ref={sectionRef}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipe.current = null;
      }}
      className="relative touch-pan-y select-none overflow-hidden md:h-[70svh] lg:h-[88.5svh] min-[1900px]:h-[878px]"
    >
      <div className="absolute inset-0 isolate">
        {data.slides.map((slide, i) => (
          // gsap takes over the opacity from the first change on
          <div
            key={i}
            ref={(el) => {
              layers.current[i] = el;
            }}
            className={`absolute inset-0 ${i === 0 ? "" : "opacity-0"}`}
          >
            <div className="absolute inset-0 overflow-hidden">
              <div data-media className="absolute inset-0">
                {/* loaded with the page, unlike the video, so the section never shows empty; the video covers it once it has a frame */}
                <Image src={slide.thumb} alt="" fill sizes="100vw" loading="eager" draggable={false} className="object-cover" />
                <video
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  src={armed ? slide.video : undefined}
                  muted
                  playsInline
                  preload="metadata"
                  onEnded={() => {
                    if (i === active) go((i + 1) % total, 1);
                  }}
                  className="absolute inset-0 size-full object-cover"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-black/50" />

      {/* below md: title, arrows, line, text; from md the title moves under the line, and from lg it sits beside the text */}
      <div className="container relative grid h-full grid-cols-1 content-center [grid-template-areas:'title'_'nav'_'line'_'text'] max-md:py-[100px] md:[grid-template-areas:'nav'_'line'_'title'_'text'] lg:grid-cols-2 lg:gap-x-30 lg:[grid-template-areas:'nav_nav'_'line_line'_'title_text']">
        <div className="mb-[70px] grid [grid-area:title] md:mb-30 lg:mb-0">
          {data.slides.map((slide, i) => (
            <h2
              key={i}
              ref={(el) => {
                titles.current[i] = el;
              }}
              aria-label={slide.title.replace("\n", " ")}
              className="invisible hero-title text-white [grid-area:1/1] max-[389.98px]:text-[7.7vw] md:section-title"
            >
              {slide.title.split("\n").map((line) => (
                <span key={line} aria-hidden="true" className="block overflow-y-clip">
                  {line.split(" ").map((word, w) => (
                    <span key={w}>
                      {w > 0 && " "}
                      <span className="inline-block whitespace-nowrap">
                        {word.split("").map((char, c) => (
                          <span key={c} data-char className="inline-block">
                            {char}
                          </span>
                        ))}
                      </span>
                    </span>
                  ))}
                </span>
              ))}
            </h2>
          ))}
        </div>

        <div className="flex gap-[10px] [grid-area:nav] md:gap-2">
          <NavButton direction="prev" onClick={() => go(active - 1, -1)} disabled={active === 0} />
          <NavButton direction="next" onClick={() => go(active + 1, 1)} disabled={active === total - 1} />
        </div>

        <div className="my-[24px] h-px bg-white/25 [grid-area:line] md:my-60">
          <div ref={bar} className="h-full origin-left bg-white" style={{ transform: "scaleX(0)" }} />
        </div>

        <div className="[grid-area:text]">
          {/* the pill stays put; only its number rolls */}
          <span className="flex h-[26px] w-fit items-center overflow-clip rounded-full bg-primary px-[10px] text-[12px] md:inline-block md:h-auto md:px-[17.5px] md:py-3 md:text-[20px] 3xl:min-w-[86px] text-white md:max-h-[38px] text-trim">
            <span className="relative inline-block">
              {data.slides.map((_, i) => (
                <span
                  key={i}
                  aria-hidden={i !== active}
                  className={`top-0 right-0 inline-block transition-[translate] duration-800 ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none ${i === active ? "relative" : `absolute ${i < active ? "-translate-y-[250%]" : "translate-y-[250%]"}`}`}
                >
                  {pad(i + 1)}
                </span>
              ))}
            </span>
            /<span className="text-white/40">{pad(total)}</span>
          </span>
          <div className="mt-[20px] grid md:mt-20">
            {data.slides.map((slide, i) => (
              <div
                key={i}
                ref={(el) => {
                  texts.current[i] = el;
                }}
                className="invisible [grid-area:1/1]"
              >
                <h3 className="text-subtitle max-w-[16em] text-balance text-white md:max-w-[13.5em] md:text-wrap">{slide.subtitle}</h3>
                <p className="text-description mt-[10px] max-w-[27.6em] text-white/70 md:mt-20 md:max-w-[23.5em]">{slide.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Highlights;
