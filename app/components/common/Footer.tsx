"use client";

import { useState } from "react";
import { useLenis } from "lenis/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { footerData } from "./data";
import CommonButton from "./CommonButton";
import SectionTitle from "./SectionTitle";
import EdgeLine from "./EdgeLine";
import SocialLink from "./SocialLink";
import { moveUpV4 } from "./motionVariants";
import { useUncovered } from "./useUncovered";
import { motion } from "motion/react";

type Props = {
  data: typeof footerData;
};

const Footer = ({ data }: Props) => {
  const pathname = usePathname();
  // top corners only round once the page has scrolled all the way down
  const [atEnd, setAtEnd] = useState(false);
  useLenis(({ scroll, limit }) => setAtEnd(scroll >= limit - 2));
  // the footer sits under the page, so its intro waits until it is actually uncovered
  const [introRef, introShown] = useUncovered<HTMLDivElement>();
  const [navRef, navShown] = useUncovered<HTMLElement>();
  const [socialsRef, socialsShown] = useUncovered<HTMLDivElement>();

  return (
    <footer
      className={`relative overflow-hidden xl:sticky xl:bottom-0 xl:z-0 section-top-spacing max-md:pt-[clamp(50px,50px+(100vw-420px)*30/348,80px)] pb-60 max-md:pb-[clamp(15px,15px+(100vw-420px)*28/348,43px)] min-[1900px]:pb-[64px] transition-[border-radius] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${atEnd ? "rounded-t-[20px] md:rounded-t-[40px]" : "rounded-t-none"}`}
    >
      {/* on phones it is stretched rather than cropped, so the whole beam of light shows, as in the design */}
      <Image src={data.background} alt="" fill sizes="100vw" className="object-cover max-md:object-fill pointer-events-none" />
      <div className="container pointer-events-none absolute inset-x-0 top-0">
        <Image src={data.bgShape} alt="" width={542} height={333} className="pointer-events-none ml-auto block h-auto max-w-[36%] max-md:-mt-[min(4.1vw,23px)] max-md:w-[min(46.15vw,255px)] max-md:max-w-none 3xl:max-w-[60%] opacity-60" />
      </div>

      <div className="container relative">
        <div className="grid gap-40 max-md:gap-0">
          {/* row 1: from lg the contact details follow the title at a set distance;
              under lg this wrapper drops out and both sit in the grid */}
          <div className="contents lg:flex lg:items-start lg:gap-x-[110px] min-[1900px]:gap-x-[115px]">
            <div ref={introRef}>
              <SectionTitle text={data.title} className="section-title text-white max-lg:max-w-[20ch] lg:whitespace-nowrap" />
              <motion.p
                initial="hidden"
                animate={introShown ? "show" : "hidden"}
                variants={moveUpV4(0.15)}
                className="text-description mt-20 max-w-[27.65em] text-white/70 max-md:mt-(--flow-10) max-md:max-w-[23.5em]"
              >
                {data.description}
              </motion.p>
              <motion.div
                initial="hidden"
                animate={introShown ? "show" : "hidden"}
                variants={moveUpV4(0.35)}
                className="mt-40 max-md:mt-(--flow-20)"
              >
                <CommonButton label={data.button.label} href={data.button.href} />
              </motion.div>
            </div>
            {/* between md and lg the logo sits on the right of the contact details (the row-3 logo is hidden there) */}
            <div className="mt-3 max-md:mt-(--flow-30) lg:shrink-0 max-lg:flex max-lg:items-start max-lg:justify-between max-lg:gap-20">
              <div>
                <motion.a
                  href={`tel:${data.contact.phone.replace(/\s/g, "")}`}
                  initial="hidden"
                  animate={introShown ? "show" : "hidden"}
                  variants={moveUpV4(0.25)}
                  className="text-subtitle block text-white w-fit"
                >
                  {data.contact.phone}
                </motion.a>
                <motion.a
                  href={`mailto:${data.contact.email}`}
                  initial="hidden"
                  animate={introShown ? "show" : "hidden"}
                  variants={moveUpV4(0.35)}
                  className="text-subtitle mt-[10px] max-md:mt-[8px] block underline text-white w-fit"
                >
                  {data.contact.email}
                </motion.a>
                <motion.p
                  initial="hidden"
                  animate={introShown ? "show" : "hidden"}
                  variants={moveUpV4(0.45)}
                  className="text-description mt-20 max-md:mt-(--flow-20) whitespace-pre-line text-white/70 w-fit"
                >
                  {data.contact.address}
                </motion.p>
              </div>
              <motion.div initial="hidden" animate={introShown ? "show" : "hidden"} variants={moveUpV4(0.35)} className="shrink-0 max-md:hidden lg:hidden">
                <Link href="/" aria-label="Unity Excellence home" className="inline-block">
                  <Image src={data.logo} alt="Unity Excellence" width={116} height={103} className="pointer-events-none h-auto w-[110px]" />
                </Link>
              </motion.div>
            </div>
          </div>

          {/* row 2 */}
          <EdgeLine height="h-2 md:h-2.5 3xl:h-3.75" color="border-white/20" direction="center" className="max-md:my-(--flow-30)" />

          {/* row 3 */}
          {/* from lg the links sit at a set distance from the icons, which hold the right edge */}
          <div className="contents lg:flex lg:items-center lg:gap-x-[80px] min-[1900px]:gap-x-[87px]">
            {/* shares the links' row, so it rises in on the same uncover */}
            <motion.div initial="hidden" animate={navShown ? "show" : "hidden"} variants={moveUpV4()} className="mr-auto shrink-0 md:max-lg:hidden">
              <Link href="/" aria-label="Unity Excellence home" className="inline-block max-md:block max-md:w-fit">
                <Image src={data.logo} alt="Unity Excellence" width={116} height={103} className="pointer-events-none h-auto w-[110px] max-md:w-[clamp(67px,67px+(100vw-420px)*43/348,110px)] 3xl:w-[116px]" />
              </Link>
            </motion.div>

            {/* links start slightly bunched and spread out to their spacing once uncovered, easing just past it before settling */}
            <nav
              ref={navRef}
              className={`flex flex-wrap gap-y-20 max-md:mt-(--flow-25) [--gap:min(var(--flow-25),(100vw-278px)/4)] transition-[column-gap] duration-[1100ms] ease-[cubic-bezier(0.34,2,0.64,1)] ${navShown ? "gap-x-40 max-md:gap-x-(--gap) 3xl:gap-x-50" : "gap-x-[calc(var(--spacing-40)*0.8)] max-md:gap-x-[calc(var(--gap)*0.8)] 3xl:gap-x-[calc(var(--spacing-50)*0.8)]"}`}
            >
              {data.navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`text-subtitle-sm max-md:text-[clamp(15px,15px+(100vw-420px)*4.6/348,19.6px)] whitespace-nowrap transition-colors duration-400 hover:text-white ${pathname === link.href ? "text-white" : "text-white/50"}`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            {/* the reverse of the links: icons start slightly spread and close in, easing just past their gap before settling */}
            <div
              ref={socialsRef}
              className={`flex max-md:mt-(--flow-25) transition-[gap] lg:shrink-0 duration-[1100ms] ease-[cubic-bezier(0.34,2,0.64,1)] ${socialsShown ? "gap-2 md:gap-2.5" : "gap-4"}`}
            >
              {data.socials.map((social) => (
                <SocialLink key={social.label} {...social} />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-100 max-md:mt-(--flow-30) flex flex-col-reverse gap-20 text-description-2 text-white/40 md:flex-row md:items-center md:justify-between">
          {/* left out on phones, as in the design */}
          <div className="flex flex-wrap gap-x-40 gap-y-[10px] max-md:hidden">
            {data.legalLinks.map((link) => (
              <Link key={link.label} href={link.href} className="transition-colors duration-400 hover:text-white">
                {link.label}
              </Link>
            ))}
          </div>
          <p className="max-md:text-[clamp(10px,10px+(100vw-420px)*2.8/348,12.8px)] max-md:leading-none max-md:text-white/70">{data.copyright}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
