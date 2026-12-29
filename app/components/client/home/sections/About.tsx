"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionTemplate, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { aboutData } from "../data";
import CommonButton from "@/app/components/common/CommonButton";
import { useIntroCue } from "@/app/components/common/introCue";

type Props = {
  data: typeof aboutData;
};

type ParallaxImageProps = {
  src: string;
  alt: string;
  offset: number;
  fade?: boolean;
};

// screens of scroll over which an image travels from +offset to -offset
const TRAVEL = 2.25;
const BLUR = 8;
// screens of scroll by which the images are fully sharp, well before the hero has gone
const SHARPEN = 0.6;

// also runs during server render, where there is no window
const screenHeight = () => (typeof window === "undefined" ? 1 : window.innerHeight);
// below md the images are one row under the text instead of around it, and the section simply follows the hero
const isStacked = () => window.innerWidth < 768;

const ParallaxImage = ({ src, alt, offset, fade = false }: ParallaxImageProps) => {
  const { scrollY } = useScroll();

  // keeps drifting the whole time the section is on screen, not only until it settles
  const y = useTransform(scrollY, (v) => {
    const progress = Math.min(v / (screenHeight() * TRAVEL), 1);
    return offset * (1 - 2 * progress);
  });
  // sharpens while the hero scrolls away
  const blurAmount = useTransform(scrollY, (v) => BLUR * (1 - Math.min(v / (screenHeight() * SHARPEN), 1)));
  const filter = useMotionTemplate`blur(${blurAmount}px)`;

  return (
    <motion.div style={{ y, filter }} className="relative size-[85px] overflow-hidden rounded-[10px] will-change-transform lg:size-[100px] xl:size-150">
      <Image src={src} alt={alt} fill sizes="150px" className="object-cover" />
      {/* fade moves with the image */}
      {fade && <div className="absolute inset-x-0 bottom-0 h-[85%] bg-linear-to-b from-background/0 to-background opacity-70" />}
    </motion.div>
  );
};

// below md: left to right, as indexes into the images
const STRIP_ORDER = [2, 0, 1, 3];
// at a 390px screen the images are 104px with 7.7px between them; the row is this much wider than the screen
const STRIP_OVERFLOW = 12.6;
// screens of scroll over which the row slides across, from its first image fully in view to its last,
// and by which its images are sharp
const STRIP_TRAVEL = 1.2;
const STRIP_SHARPEN = 0.4;

// below md: one row of images from edge to edge, sliding sideways a little as the page scrolls
const ImageStrip = ({ images }: { images: Props["data"]["images"] }) => {
  const { scrollY } = useScroll();
  const x = useTransform(scrollY, (v) => `${-STRIP_OVERFLOW * Math.min(v / (screenHeight() * STRIP_TRAVEL), 1)}vw`);
  const blurAmount = useTransform(scrollY, (v) => BLUR * (1 - Math.min(v / (screenHeight() * STRIP_SHARPEN), 1)));
  const filter = useMotionTemplate`blur(${blurAmount}px)`;

  return (
    <div className="mt-[30px] overflow-x-clip md:hidden">
      <motion.div style={{ x, filter }} className="flex w-max gap-[1.975vw] will-change-transform">
        {STRIP_ORDER.map((i) => (
          <div key={images[i].src} className="relative size-[26.67vw] overflow-hidden rounded-[6.3px]">
            <Image src={images[i].src} alt={images[i].alt} fill sizes="27vw" className="object-cover" />
            <div className="absolute inset-x-0 bottom-0 h-[56%] bg-linear-to-b from-background/0 to-background opacity-70" />
          </div>
        ))}
      </motion.div>
    </div>
  );
};

// starting offset (px) per image: top-left, top-right, bottom-left, bottom-right;
// each bottom image drifts 30px more than the one above it, so the gap between them stays the same on both sides
const OFFSETS = [90, 130, 120, 160];

// text drops in from above, bottom-up: button, then description, then title
const DROP = -40;
const ELASTIC = { type: "spring", stiffness: 260, damping: 14 } as const;
// slower and softer than the button's spring, so the larger title glides in
const TITLE_ELASTIC = { type: "spring", stiffness: 120, damping: 10 } as const;
const SMOOTH = { duration: 0.6, ease: [0.22, 1, 0.36, 1] } as const;
const reveal = (shown: boolean, delay: number, transition: typeof ELASTIC | typeof TITLE_ELASTIC | typeof SMOOTH) => ({
  initial: { y: DROP, opacity: 0 },
  animate: shown ? { y: 0, opacity: 1 } : undefined,
  transition: { ...transition, delay },
});

// matches the hero height in Hero.tsx: calc(100svh - 19px)
const HERO_GAP = 19;

const About = ({ data }: Props) => {
  const [topRow, bottomRow] = [data.images.slice(0, 2), data.images.slice(2, 4)];
  const textRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const introCued = useIntroCue();
  const { scrollY } = useScroll();
  // the lower images start below their spot and would peek into the strip under the hero at the top of the page;
  // that strip stays white and opens up as the hero lifts
  const clipPath = useTransform(scrollY, (v) => `inset(0 0 ${Math.max(HERO_GAP - v, 0)}px 0)`);

  // the text sits under the hero curtain, so "in view" fires too early;
  // wait until the hero's bottom edge has passed the middle of the text.
  // below md nothing covers the text, but it can be on screen from the start, so it waits for the site intro instead
  const check = (scroll: number) => {
    if (shown || !textRef.current) return;
    const { top, height } = textRef.current.getBoundingClientRect();
    const middle = top + height / 2;
    if (isStacked()) {
      if (introCued && middle < window.innerHeight) setShown(true);
      return;
    }
    const heroBottom = window.innerHeight - HERO_GAP - scroll;
    if (heroBottom < middle && middle < window.innerHeight) setShown(true);
  };
  useMotionValueEvent(scrollY, "change", check);
  // covers a reload that restores the page mid-scroll, and text already on screen when the site intro ends
  useEffect(() => check(scrollY.get()), [introCued]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    // pinned to the bottom of the screen while the hero scrolls up over it, then scrolls on with the page once fully uncovered;
    // only from md, and on screens tall enough to show the whole section, so none of it is cut off while pinned
    <motion.section style={{ clipPath }} className="section-spacing max-md:[clip-path:none]! md:[@media(min-height:700px)]:sticky md:[@media(min-height:700px)]:bottom-0">
      {/* below md: only the text here, with the images in a row of their own below it.
          md–lg: images and text share one grid cell, so the section grows if the text is taller than the images;
          from lg the text is absolutely positioned over the images as before */}
      <div className="container relative md:grid">
        <div className="relative max-md:hidden md:[grid-area:1/1] md:flex md:flex-col md:justify-between">
          <div className="flex justify-between px-50">
            {topRow.map((image, i) => (
              <ParallaxImage key={image.src} src={image.src} alt={image.alt} offset={OFFSETS[i]} />
            ))}
          </div>
          <div className="mt-60 flex justify-between">
            {bottomRow.map((image, i) => (
              <ParallaxImage key={image.src} src={image.src} alt={image.alt} offset={OFFSETS[i + 2]} fade />
            ))}
          </div>
        </div>

        <div ref={textRef} className="flex flex-col items-center text-center md:relative md:[grid-area:1/1] lg:absolute lg:inset-0 lg:[grid-area:auto]">
          <motion.h2 {...reveal(shown, 0.4, TITLE_ELASTIC)} className="section-title max-md:text-[clamp(26px,26px+(100vw-420px)*7/348,33px)] max-w-[18.3em] md:max-w-[min(18.3em,calc(100%-2*(var(--space-50)+85px+30px)))] lg:max-w-[min(18.3em,calc(100%-2*(var(--space-50)+100px+40px)))] xl:max-w-[min(18.3em,calc(100%-2*(var(--space-50)+150px+40px)))] bg-linear-[var(--gradient-angle)] from-primary from-[21.05%] to-primary-light to-[84.98%] animate-gradient-wave bg-clip-text text-transparent">
            {data.title}
          </motion.h2>
          <motion.p {...reveal(shown, 0.2, SMOOTH)} className="text-description mt-[10px] mb-[20px] max-w-[27.6em] md:mt-20 md:mb-40 md:max-w-[min(29.5em,calc(100%-2*(85px+30px)))] text-secondary">
            {data.description}
          </motion.p>
          <motion.div {...reveal(shown, 0, ELASTIC)}>
            <CommonButton
              label={data.button.label}
              href={data.button.href}
              variant="dark"
            />
          </motion.div>
        </div>
      </div>
      <ImageStrip images={data.images} />
    </motion.section>
  );
};

export default About;
