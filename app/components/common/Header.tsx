"use client";

import { useCallback, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import Image from "next/image";
import Link from "next/link";
import { headerData, menuData } from "./data";
import CommonButton from "./CommonButton";
import Menu from "./Menu";
import { usePressScale } from "./usePressScale";

type Props = {
  data: typeof headerData;
};

const Header = ({ data }: Props) => {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const containerRef = useRef<HTMLDivElement>(null);
  const pressScale = usePressScale();

  // hide while scrolling down, show again on scroll up
  useLenis(({ scroll, direction }) => {
    setScrolled(scroll > 150);
    if (direction === 1 && scroll > 150) setHidden(true);
    if (direction === -1) setHidden(false);
  });

  // white bar only while the header is showing mid-page, not while it slides away;
  // the compact size follows `scrolled` alone, so the header doesn't grow (and shift its buttons) as it hides
  const solid = scrolled && !hidden;

  return (
    <>
      {/* faded out while the menu is open: the menu has its own bar, and this one would show through the dimmed page beside it */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[translate,background-color,padding,box-shadow,opacity] [transition-duration:800ms,800ms,800ms,800ms,300ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${hidden ? "-translate-y-[calc(100%+20px)]" : "translate-y-0"} ${scrolled ? "py-20" : "pt-[43px] md:pt-50"} ${solid ? "bg-white shadow-[0_4px_20px_rgba(21,38,99,0.06)]" : ""} ${menuOpen ? "opacity-0" : ""}`}
      >
        {/* below md: logo left, hamburger right, no button */}
        <div ref={containerRef} className="container flex items-center justify-between md:grid md:grid-cols-3">
          <button
            type="button"
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen(true)}
            data-intro="header-end"
            {...pressScale}
            className="group relative isolate order-last flex size-(--btn-size) cursor-pointer items-center justify-center justify-self-start overflow-hidden rounded-full border border-border-color md:order-none"
          >
            {/* on hover one fill drops from the top and one rises from the bottom, meeting in the middle,
                in the colour opposite the bar behind it */}
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 top-0 -z-10 h-full translate-y-[-101%] rounded-b-[40%] transition-transform duration-200 ease-linear group-hover:translate-y-[-15%] ${solid ? "bg-primary" : "bg-white"}`}
            />
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 bottom-0 -z-10 h-full translate-y-[101%] rounded-t-[40%] transition-transform duration-200 ease-linear group-hover:translate-y-[15%] ${solid ? "bg-primary" : "bg-white"}`}
            />
            {/* icon is navy; white over the hero, and flips against the hover fill */}
            <Image
              src="/assets/icons/common/hamburger.svg"
              alt=""
              width={20}
              height={15}
              className={`pointer-events-none h-auto w-[14px] md:w-4 lg:w-5 transition-[filter] duration-200 ease-linear ${solid ? "group-hover:brightness-0 group-hover:invert" : "brightness-0 invert group-hover:brightness-100 group-hover:invert-0"}`}
            />
          </button>

          <Link href="/" aria-label="Unity Excellence home" data-intro="header-logo" className="justify-self-center">
            {/* height stays auto in both states so it animates with the width instead of snapping */}
            <Image src={data.logo} alt="Unity Excellence" width={129} height={114} preload
              className={`h-auto pointer-events-none transition-[width,filter] duration-800 ease-[cubic-bezier(0.65,0,0.35,1)] ${scrolled ? "w-[70px] lg:w-[80px] 2xl:w-[90px] 3xl:w-[100px]" : "w-[79px] md:w-[80px] lg:w-[100px] 2xl:w-[110px] 3xl:w-[128.44px]"} ${solid ? "" : "brightness-0 invert"}`}
            />
          </Link>

          <div data-intro="header-end" className="justify-self-end max-md:hidden">
            <CommonButton label={data.button.label} href={data.button.href} variant={solid ? "dark" : "light"} />
          </div>
        </div>
      </header>
      <Menu data={menuData} open={menuOpen} onClose={closeMenu} alignRef={containerRef} />
    </>
  );
};

export default Header;
