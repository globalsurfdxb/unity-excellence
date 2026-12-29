"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectFade } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/effect-fade";
import { highlightsData } from "../data";
import NavButton from "@/app/components/common/NavButton";
import SectionTitle from "@/app/components/common/SectionTitle";
import { motion } from "framer-motion";
import { moveUp } from "@/app/components/common/motionVariants";

type Props = {
  data: typeof highlightsData;
};

const pad = (n: number) => String(n).padStart(2, "0");

const Highlights = ({ data }: Props) => {
  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  // stays true once the section has first been on screen, so the sources are only attached (and downloaded) from then on
  const [armed, setArmed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const bar = useRef<HTMLDivElement>(null);
  const total = data.slides.length;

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

  // a new slide starts its video from the beginning; the rest stay paused
  useEffect(() => {
    videos.current.forEach((video, i) => {
      if (!video) return;
      if (i === active) video.currentTime = 0;
      else video.pause();
    });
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
      if (video.duration && bar.current) {
        bar.current.style.transform = `scaleX(${video.currentTime / video.duration})`;
      }
      frame = requestAnimationFrame(tick);
    };
    tick();

    return () => cancelAnimationFrame(frame);
  }, [active, inView]);

  return (
    <section ref={sectionRef} className="relative md:h-[70svh] lg:h-[88.5svh] min-[1900px]:h-[878px] overflow-hidden">
      {data.slides.map((slide, i) => (
        <div key={i} className={`absolute inset-0 transition-opacity duration-600 ${i === active ? "opacity-100" : "opacity-0"}`}>
          {/* loaded with the page, unlike the video, so the section never shows empty; the video covers it once it has a frame */}
          <Image src={slide.thumb} alt="" fill sizes="100vw" loading="eager" className="object-cover" />
          <video
            ref={(el) => {
              videos.current[i] = el;
            }}
            src={armed ? slide.video : undefined}
            muted
            playsInline
            preload="metadata"
            onEnded={() =>
              i === total - 1 ? swiper?.slideTo(0) : swiper?.slideNext()
            }
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-black/50" />

      <div className="container relative flex h-full flex-col justify-center max-md:py-[100px]">
        {/* below md the title sits above the arrows, outside the slider: all of them share one spot and fade over each other.
            the active one is on top and visible at once, as its entrance only plays when nothing covers it */}
        <div className="mb-[70px] grid md:hidden">
          {data.slides.map((slide, i) => (
            <div
              key={i}
              className={`[grid-area:1/1] duration-300 ${i === active ? "relative z-1 transition-opacity" : "invisible opacity-0 transition-[opacity,visibility]"}`}
            >
              <SectionTitle text={slide.title} play={i === active} className="hero-title text-white max-[389.98px]:text-[7.7vw]" />
            </div>
          ))}
        </div>
        <div className="flex gap-[10px] md:gap-2">
          <NavButton
            direction="prev"
            onClick={() => swiper?.slidePrev()}
            disabled={active === 0}
          />
          <NavButton
            direction="next"
            onClick={() => swiper?.slideNext()}
            disabled={active === total - 1}
          />
        </div>
        <div className="mt-[24px] h-px bg-white/25 md:mt-60">
          <div
            ref={bar}
            className="h-full origin-left bg-white"
            style={{ transform: "scaleX(0)" }}
          />
        </div>

        <Swiper
          modules={[EffectFade]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          onSwiper={setSwiper}
          onRealIndexChange={(s) => setActive(s.realIndex)}
          className="mt-[24px] w-full md:mt-60"
        >
          {data.slides.map((slide, i) => (
            <SwiperSlide key={i}>
              <div className="grid gap-30 lg:grid-cols-2">
                {/* replays each time its slide comes in */}
                <SectionTitle
                  text={slide.title}
                  play={i === active}
                  className="section-title text-white max-md:hidden"
                />
                <div>
                  <motion.span
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    variants={moveUp(0.1)}
                    className="flex h-[26px] w-fit items-center rounded-full bg-primary px-[10px] text-[12px] md:inline-block md:h-auto md:px-[17.5px] md:py-3 md:text-[20px] 3xl:min-w-[86px] text-white md:max-h-[38px] text-trim"
                  >
                    {pad(i + 1)}/
                    <span className="text-white/40">{pad(total)}</span>
                  </motion.span>
                  <motion.h3
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    variants={moveUp(0.2)}
                    className="text-subtitle mt-[20px] max-w-[13.5em] md:mt-20 text-white"
                  >
                    {slide.subtitle}
                  </motion.h3>
                  <motion.p
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    variants={moveUp(0.3)}
                    className="text-description mt-[10px] max-w-[27.6em] md:mt-20 md:max-w-[23.5em] text-white/70"
                  >
                    {slide.description}
                  </motion.p>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

export default Highlights;
