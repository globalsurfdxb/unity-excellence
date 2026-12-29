"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useLenis } from "lenis/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { menuData } from "./data";
import CommonButton from "./CommonButton";
import SocialLink from "./SocialLink";
import { usePressScale } from "./usePressScale";

gsap.registerPlugin(CustomEase);
// same curve as the wipe in the site intro
const wipeEase = CustomEase.create("menu-wipe", "M0,0 C0.5,0 0.05,1 1,1");
// same spring as the header buttons in the site intro
const SPRING = "elastic.out(1.1, 0.6)";
// seconds the light blue sheet runs ahead of the panel; sets how wide a band of it shows
const SHEET_LEAD = 0.04;

type Props = {
  data: typeof menuData;
  open: boolean;
  onClose: () => void;
  // the header's container; the menu's content lines up with its left edge
  alignRef: RefObject<HTMLElement | null>;
};

// below lg the panel is full width and only as tall as its content, comes down from the top instead of in from the left,
// and the sub links open under their item instead of beside the list
const isStacked = () => window.innerWidth < 1024;

const LINE = "h-px shrink-0 bg-linear-to-r from-white/0 via-white/20 to-white/0";

// hides what is below its box, so the text inside can rise into view
const MASK = "block overflow-y-clip";

// the empty space between the menu's rows; from lg it gives way, down to half, on screens too short for the whole menu,
// so the text and the gaps between the links keep their size
const Space = ({ size, className = "" }: { size: string; className?: string }) => (
  <div aria-hidden="true" style={{ flexBasis: size, minHeight: `calc(${size} / 2)` }} className={`max-lg:shrink-0 ${className}`} />
);

// gsap turns off the css scale and translate of whatever it moves, so for elements that use those it moves a wrapper or a child;
// a sheet of light blue sweeps in with the panel right behind it, both with a curved front edge that straightens as they land;
// the photo and the content travel slower than the panel, so it uncovers them, and then each row makes its own entrance
const buildEntrance = (dialog: HTMLElement) => {
  const q = (name: string) => dialog.querySelectorAll(`[data-menu="${name}"]`);
  const { offsetWidth: width, offsetHeight: height } = dialog.querySelector<HTMLElement>('[data-menu="panel"]')!;
  const stacked = isStacked();
  const axis = stacked ? "yPercent" : "xPercent";
  const curve = stacked ? `${width / 2}px ${Math.min(height * 0.2, 110)}px` : `${Math.min(width * 0.35, 420)}px ${height / 2}px`;
  const curved = { [stacked ? "borderBottomLeftRadius" : "borderTopRightRadius"]: curve, borderBottomRightRadius: curve };
  const straight = { [stacked ? "borderBottomLeftRadius" : "borderTopRightRadius"]: stacked ? "20px 20px" : "0px 0px", borderBottomRightRadius: stacked ? "20px 20px" : "40px 40px" };

  const tl = gsap
    .timeline()
    .fromTo(q("overlay"), { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power2.out" }, 0)
    .set(q("sheet"), { height }, 0)
    .fromTo(q("sheet"), { [axis]: -101, ...curved }, { [axis]: 0, ...straight, duration: 1.1, ease: wipeEase }, 0)
    .fromTo(q("panel"), { [axis]: -101, ...curved }, { [axis]: 0, ...straight, duration: 1.1, ease: wipeEase, clearProps: "all" }, SHEET_LEAD)
    .set(q("sheet"), { opacity: 0 })
    .fromTo(q("inner"), { [axis]: 45 }, { [axis]: 0, duration: 1.1, ease: wipeEase }, SHEET_LEAD)
    .fromTo(q("photo"), { scale: 1.25 }, { scale: 1, duration: 1.9, ease: "power3.out" }, 0.2)
    .fromTo(q("watermark"), { xPercent: 35, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.6, ease: "power3.out" }, 0.5)
    // top bar
    .fromTo(q("button"), { y: -40 }, { y: 0, duration: 1.4, ease: SPRING, stagger: 0.12 }, 0.6)
    .fromTo(q("button"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out", stagger: 0.12 }, 0.6)
    .fromTo(q("cross"), { rotation: -90 }, { rotation: 0, duration: 0.9, ease: "power3.out" }, 0.65)
    .fromTo(q("stroke"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.inOut", stagger: 0.12 }, 0.7)
    .fromTo(q("logo"), { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 0.65)
    .fromTo(q("line"), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 1.2, ease: "power3.inOut", stagger: 0.15 }, 0.5);

  // each link's letters roll up from behind its baseline, one link after the other
  q("item").forEach((item, i) => {
    const at = 0.55 + i * 0.08;
    tl.fromTo(
      item.querySelectorAll('[data-menu="char"]'),
      { yPercent: 115, rotation: 10, transformOrigin: "0% 100%" },
      { yPercent: 0, rotation: 0, duration: 0.9, ease: "power4.out", stagger: 0.02, clearProps: "transform" },
      at,
    )
      .fromTo(item.querySelectorAll('[data-menu="circle"]'), { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.8, ease: "back.out(1.7)" }, at + 0.45)
      .fromTo(item.querySelectorAll('[data-menu="arrow"]'), { xPercent: -150, yPercent: 150 }, { xPercent: 0, yPercent: 0, duration: 0.6, ease: "power3.out" }, at + 0.65);
  });

  return tl
    .fromTo(q("rise"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.1 }, 1)
    .fromTo(q("divider"), { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "power3.inOut" }, 1)
    .fromTo(dialog.querySelectorAll('[data-menu="socials"] > a'), { y: 40 }, { y: 0, duration: 1.4, ease: SPRING, stagger: 0.08 }, 1.05)
    .fromTo(dialog.querySelectorAll('[data-menu="socials"] > a'), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out", stagger: 0.08 }, 1.05);
};

// quicker than the entrance, and on its own wrappers, so it can start or be called off at any point of it
const buildExit = (dialog: HTMLElement) => {
  const q = (name: string) => dialog.querySelectorAll(`[data-menu="${name}"]`);
  const { offsetWidth: width, offsetHeight: height } = dialog.querySelector<HTMLElement>('[data-menu="panel"]')!;
  const [axis, size] = isStacked() ? ["y", height] : ["x", width];
  return gsap
    .timeline({ paused: true })
    .to(q("content"), { [axis]: size * 0.12, opacity: 0, duration: 0.45, ease: "power2.in" }, 0)
    .to(q("stage"), { [axis]: -size - 2, duration: 0.8, ease: wipeEase }, 0.05)
    .to(q("shade"), { opacity: 0, duration: 0.5, ease: "power2.inOut" }, 0.25);
};

// panel over a dimmed page; below lg it drops down from the top, as tall as its content;
// from lg it is full height, slides in from the left and covers part of the screen, square in the bottom left corner, and widens to all of it with both corners rounded
// while an item with sub links is active
const Menu = ({ data, open, onClose, alignRef }: Props) => {
  const pathname = usePathname();
  const lenis = useLenis();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // set while the menu is on screen: undoes every inline style of the animations once it has closed
  const motion = useRef<gsap.Context | null>(null);
  const entrance = useRef<gsap.core.Timeline | null>(null);
  const exit = useRef<gsap.core.Timeline | null>(null);
  const pressScale = usePressScale();

  const current = Math.max(data.links.findIndex((link) => link.href === pathname), 0);
  const [active, setActive] = useState<number | null>(current);
  const [activeSub, setActiveSub] = useState(0);
  const expanded = active !== null && data.links[active].children.length > 0;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    dialog.showModal();
    dialog.querySelector('[data-menu="nav"]')?.scrollTo(0, 0);
    lenis?.stop();

    const align = () => {
      const container = alignRef.current;
      if (!container) return;
      const left = container.getBoundingClientRect().left + parseFloat(getComputedStyle(container).paddingLeft);
      dialog.style.setProperty("--menu-x", `${left}px`);
      // how far left of centre the logo sits to have equal gaps to the close button and the wider button on the right
      const [start, end] = ["start", "end"].map((side) => dialog.querySelector<HTMLElement>(`[data-menu-bar="${side}"]`)?.offsetWidth ?? 0);
      dialog.style.setProperty("--logo-shift", `${(start - end) / 2}px`);
    };
    align();
    window.addEventListener("resize", align);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (motion.current) {
      // reopened while closing: turn back and carry on
      exit.current?.reverse();
      entrance.current?.play();
    } else if (!reduced) {
      motion.current = gsap.context(() => {
        entrance.current = buildEntrance(dialog);
        exit.current = buildExit(dialog);
      }, dialog);
    }

    return () => {
      window.removeEventListener("resize", align);
      const finish = () => {
        dialog.close();
        lenis?.start();
        motion.current?.revert();
        motion.current = entrance.current = exit.current = null;
      };
      // no motion wanted, already shut by the browser, or gone from the page (navigation): nothing left to animate
      if (!exit.current || !dialog.open || !dialog.isConnected) {
        finish();
        return;
      }
      entrance.current?.pause();
      // the panel may have changed size since
      if (exit.current.progress() === 0) motion.current?.add(() => {
        exit.current?.kill();
        exit.current = buildExit(dialog);
      });
      exit.current.eventCallback("onComplete", finish).play();
    };
  }, [open, lenis, alignRef]);

  useEffect(
    () => () => {
      motion.current?.revert();
      motion.current = entrance.current = exit.current = null;
    },
    [],
  );

  const activate = (index: number) => {
    setActive(index);
    setActiveSub(0);
  };

  // mouse only: a tap also fires this, right before its click
  const onItemEnter = (e: PointerEvent, index: number) => {
    if (e.pointerType !== "mouse" || index === active) return;
    if (isStacked() && data.links[index].children.length) return;
    activate(index);
  };

  const onItemFocus = (target: HTMLElement, index: number) => {
    if (index === active || !target.matches(":focus-visible")) return;
    if (isStacked() && data.links[index].children.length) return;
    activate(index);
  };

  // an item with sub links toggles them when stacked, and on a wide touch screen shows them on the first tap
  const onItemClick = (e: MouseEvent, index: number) => {
    const isActive = index === active;
    if (data.links[index].children.length && (isStacked() || !isActive)) {
      e.preventDefault();
      if (isActive) setActive(null);
      else activate(index);
      return;
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      id="site-menu"
      aria-label="Menu"
      // Escape closes it through the same animation as the button
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // fires once it is really shut (the browser can also force that, e.g. on a second Escape); back to its first state for next time
      onClose={() => {
        setActive(current);
        setActiveSub(0);
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-white backdrop:bg-transparent"
    >
      <div data-menu="shade" aria-hidden="true" onClick={onClose} className="absolute inset-0">
        <div data-menu="overlay" className="h-full bg-[#00000099]" />
      </div>

      <div data-menu="stage" className="pointer-events-none absolute inset-0 *:pointer-events-auto">
        <div data-menu="sheet" aria-hidden="true" className="absolute inset-y-0 left-0 w-full rounded-b-[20px] bg-primary-light motion-reduce:hidden lg:w-[61.77%] lg:rounded-br-[40px] lg:rounded-bl-none" />
        <div
          data-menu="panel"
          className={`absolute top-0 left-0 w-full overflow-hidden rounded-b-[20px] bg-primary lg:h-full lg:rounded-br-[40px] lg:transition-[width,border-bottom-left-radius] lg:duration-800 lg:ease-[cubic-bezier(0.65,0,0.35,1)] lg:motion-reduce:transition-none ${expanded ? "lg:rounded-bl-[40px]" : "lg:w-[61.77%] lg:rounded-bl-none"}`}
        >
          <div data-menu="inner" className="relative lg:h-full">
            {/* stretched rather than cropped, so the beam of light stays whole at either width; scaled a touch to push the photo's pale edge out of view */}
            <div data-menu="photo" className="absolute inset-0">
              <Image src={data.background} alt="" fill sizes="100vw" className="pointer-events-none scale-[1.01] object-fill" />
            </div>
            {/* below lg all of it shows, in the right half of the panel at the bottom; its cut-off top edge fades out */}
            <Image data-menu="watermark" src={data.watermark} alt="" width={607} height={970} className="pointer-events-none absolute right-0 max-w-none max-lg:bottom-0 max-lg:h-auto max-lg:w-1/2 max-lg:mask-[linear-gradient(transparent,#000_18%)] lg:top-0 lg:h-dvh lg:w-auto" />

            {/* where the screen is too short for everything, only the links scroll below lg, between the two lines; from lg all of it does */}
            <div data-menu="content" data-lenis-prevent className="scrollbar-hide relative flex max-h-dvh flex-col overflow-hidden overscroll-contain max-lg:touch-pinch-zoom lg:h-full lg:overflow-y-auto px-(--menu-x,16px)">
              {/* same layout and spacing as the header at the top of the page, so the close button lands on the hamburger */}
              <div className="flex shrink-0 items-center justify-between pt-[43px] md:grid md:grid-cols-3 md:pt-50">
                <button
                  type="button"
                  aria-label="Close menu"
                  data-menu="button"
                  data-menu-bar="start"
                  onClick={onClose}
                  {...pressScale}
                  className="group relative isolate order-last flex size-(--btn-size) cursor-pointer items-center justify-center justify-self-start overflow-hidden rounded-full border border-border-color md:order-none"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 -z-10 h-full translate-y-[-101%] rounded-b-[40%] bg-white transition-transform duration-200 ease-linear group-hover:translate-y-[-15%]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 -z-10 h-full translate-y-[101%] rounded-t-[40%] bg-white transition-transform duration-200 ease-linear group-hover:translate-y-[15%]"
                  />
                  <svg
                    data-menu="cross"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className="w-3 text-white transition-colors duration-200 ease-linear group-hover:text-primary lg:w-4"
                  >
                    {["M0.5 0.5L15.5 15.5", "M15.5 0.5L0.5 15.5"].map((d) => (
                      <path key={d} data-menu="stroke" d={d} pathLength={1} strokeDasharray="1" stroke="currentColor" strokeLinecap="round" />
                    ))}
                  </svg>
                </button>

                {/* evenly spaced between the two buttons in the narrow panel, centred on the screen once it is full width */}
                <Link
                  href="/"
                  aria-label="Unity Excellence home"
                  onClick={onClose}
                  className={`justify-self-center transition-[translate] duration-800 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none ${expanded ? "" : "lg:translate-x-(--logo-shift)"}`}
                >
                  <Image data-menu="logo" src={data.logo} alt="Unity Excellence" width={129} height={114} className="pointer-events-none h-auto w-[79px] md:w-[80px] lg:w-[100px] 2xl:w-[110px] 3xl:w-[128.44px]" />
                </Link>

                <div data-menu="button" data-menu-bar="end" className="justify-self-end max-md:hidden">
                  <CommonButton label={data.button.label} href={data.button.href} />
                </div>
              </div>

              <Space size="var(--menu-space-outer)" />
              <div data-menu="line" aria-hidden="true" className={LINE} />
              <Space size="var(--menu-space-inner)" className="max-lg:hidden" />

              {/* below lg the space around the links is part of what scrolls, so they run up to the lines, fading out just before them */}
              <nav
                data-menu="nav"
                aria-label="Main"
                className="scrollbar-hide max-lg:min-h-0 max-lg:touch-pan-y max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:py-(--menu-space-inner) max-lg:mask-[linear-gradient(transparent,#000_20px,#000_calc(100%-20px),transparent)] lg:shrink-0"
              >
                {/* 0.4em is 24px at the full 60px text; below lg a set 15px */}
                <ul className="relative flex flex-col gap-[0.4em] max-lg:gap-[15px] text-(length:--menu-text) leading-[1.2]">
                  {data.links.map((link, i) => {
                    const isActive = i === active;
                    const hasChildren = link.children.length > 0;
                    return (
                      <li key={link.label}>
                        {/* the entrance moves the link, not the li: a transformed li would become what the sub links are placed against */}
                        <Link
                          data-menu="item"
                          aria-label={link.label}
                          href={link.href}
                          aria-expanded={hasChildren ? isActive : undefined}
                          onPointerEnter={(e) => onItemEnter(e, i)}
                          onFocus={(e) => onItemFocus(e.currentTarget, i)}
                          onClick={(e) => onItemClick(e, i)}
                          className={`flex w-fit items-center gap-[calc(35em/60)] whitespace-nowrap transition-colors duration-400 ${isActive ? "text-white" : "text-white/20"}`}
                        >
                          <span aria-hidden="true" className={`${MASK} whitespace-pre`}>
                            {link.label.split("").map((char, j) => (
                              <span key={j} data-menu="char" className="inline-block">
                                {char}
                              </span>
                            ))}
                          </span>
                          <span data-menu="circle" aria-hidden="true" className="shrink-0">
                            <span
                              className={`flex size-[calc(50em/60)] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white transition-[opacity,scale] duration-400 ${isActive ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
                            >
                              <Image data-menu="arrow" src="/assets/icons/common/right-top-arrow-primary.svg" alt="" width={24} height={24} className="pointer-events-none size-[0.4em]" />
                            </span>
                          </span>
                        </Link>

                        {/* stacked: opens under its item; from lg: a second column beside the list, behind a vertical rule.
                            5.12em is the width of "Services" with its arrow, so the rule has the same space on both sides */}
                        {hasChildren && (
                          <div
                            className={`grid transition-[grid-template-rows,opacity,visibility] duration-400 lg:absolute lg:inset-y-0 lg:left-[calc(5.12em+var(--space-150))] lg:block lg:pl-150 ${isActive ? "visible grid-rows-[1fr] opacity-100 lg:delay-200" : "invisible grid-rows-[0fr] opacity-0"}`}
                          >
                            <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-px origin-top bg-linear-to-b from-white/0 via-white/20 to-white/0 transition-[scale] duration-800 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none max-lg:hidden ${isActive ? "delay-200" : "scale-y-0"}`} />
                            {/* the height is six lines with 30px between them; the gaps close up only where the menu is too short for that */}
                            <ul className="flex flex-col gap-30 max-lg:gap-[15px] overflow-hidden lg:h-full lg:max-h-[calc(var(--text-26)*7.2+var(--space-30)*5)] lg:justify-between lg:gap-0">
                              {link.children.map((child, j) => (
                                <li
                                  key={child.label}
                                  className="first:max-lg:pt-[15px] last:max-lg:pb-[5px]"
                                >
                                  <Link
                                    href={child.href}
                                    onPointerEnter={() => setActiveSub(j)}
                                    onFocus={() => setActiveSub(j)}
                                    onClick={onClose}
                                    className={`text-subtitle-sm max-lg:text-(length:--menu-sub) block w-fit transition-colors duration-400 lg:whitespace-nowrap ${j === activeSub ? "text-white" : "text-white/20 max-lg:text-white/60"}`}
                                  >
                                    <span className={MASK}>
                                      <span
                                        style={{ transitionDelay: isActive ? `${0.3 + j * 0.06}s` : "0s" }}
                                        className={`block transition-[translate] duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${isActive ? "" : "translate-y-[110%]"}`}
                                      >
                                        {child.label}
                                      </span>
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <Space size="var(--menu-space-inner)" className="grow max-lg:hidden" />
              <div data-menu="line" aria-hidden="true" className={LINE} />
              <Space size="var(--menu-space-outer)" />

              <div
                className="flex shrink-0 flex-wrap items-center justify-between gap-20"
              >
                <div className="flex flex-col items-start gap-x-30 gap-y-[8px] text-(length:--menu-contact) leading-[1.2] sm:flex-row sm:items-center">
                  <a href={`tel:${data.contact.phone.replace(/\s/g, "")}`} className="whitespace-nowrap">
                    <span className={MASK}>
                      <span data-menu="rise" className="block">{data.contact.phone}</span>
                    </span>
                  </a>
                  <span data-menu="divider" aria-hidden="true" className="h-[1.4em] w-px bg-white/10 max-sm:hidden" />
                  <a href={`mailto:${data.contact.email}`} className="whitespace-nowrap">
                    <span className={MASK}>
                      <span data-menu="rise" className="block underline">{data.contact.email}</span>
                    </span>
                  </a>
                </div>
                <div data-menu="socials" className="flex gap-2.5">
                  {data.socials.map((social) => (
                    <SocialLink key={social.label} {...social} />
                  ))}
                </div>
              </div>
              <Space size="var(--menu-space-end)" />
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default Menu;
