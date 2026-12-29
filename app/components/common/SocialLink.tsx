"use client";

import Image from "next/image";
import { usePressScale } from "./usePressScale";

type Props = {
  label: string;
  icon: string;
  href: string;
};

// round social icon, shared by the footer and the menu
const SocialLink = ({ label, icon, href }: Props) => {
  const pressScale = usePressScale();

  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      {...pressScale}
      className="group relative isolate flex size-[48px] max-lg:size-[clamp(36px,36px+(100vw-420px)*8/604,44px)] items-center justify-center overflow-hidden rounded-full border border-border-color/20"
    >
      {/* on hover one fill drops from the top and one rises from the bottom, meeting in the middle */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-full translate-y-[-101%] rounded-b-[40%] transition-transform duration-200 ease-linear group-hover:translate-y-[-15%] bg-white"
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-full translate-y-[101%] rounded-t-[40%] transition-transform duration-200 ease-linear group-hover:translate-y-[15%] bg-white"
      />
      {/* icons are navy; shown white until hover */}
      <Image
        src={icon}
        alt=""
        width={24}
        height={24}
        className="pointer-events-none max-lg:size-[18px] brightness-0 invert transition-[filter] duration-200 ease-linear group-hover:brightness-100 group-hover:invert-0"
      />
    </a>
  );
};

export default SocialLink;
