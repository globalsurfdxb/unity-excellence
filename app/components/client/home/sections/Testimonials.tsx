"use client";

import { useState } from "react";
import Image from "next/image";
import { testimonialsData } from "../data";
import SectionTitle from "@/app/components/common/SectionTitle";
import SlideCount from "@/app/components/common/SlideCount";

type Props = {
  data: typeof testimonialsData;
};

const Testimonials = ({ data }: Props) => {
  const [active, setActive] = useState(0);
  const total = data.items.length;

  const next = () => setActive((i) => (i + 1) % total);

  return (
    <section
      className="section-spacing"
    >
      <div className="container">
        <SectionTitle text={data.title} className="section-title" />

        {/* below lg: line and counter, the text, and the closing mark behind its end; from lg a mark stands on either side of the text */}
        <div
          className="relative mt-[20px] grid grid-cols-[1fr_auto] [grid-template-areas:'line_count'_'quote_quote'_'author_author'] md:mt-50 lg:grid-cols-[23.66%_auto_1fr] lg:[grid-template-areas:'open_count_line'_'open_._quote'_'open_._author']"
        >
          <div className="w-[44%] self-start [grid-area:open] max-lg:hidden">
            <Image src={data.marks.open} alt="" width={179} height={385} draggable={false} className="h-auto w-full" />
          </div>
          <div
            className="absolute top-0 right-0 -mt-[15px] w-[clamp(39.5px,39.5px+(100vw-420px)*7/604,46.5px)] [grid-area:author] lg:mt-100 lg:w-[7.57%] lg:[grid-area:quote]"
          >
            <Image src={data.marks.close} alt="" width={91} height={195} draggable={false} className="h-auto w-full" />
          </div>

          <span aria-hidden="true" className="absolute inset-y-0 left-[23.66%] w-px bg-black/8 max-lg:hidden" />

          {/* also the button to the next quote, for those who can't swipe */}
          <button
            type="button"
            aria-label={`Next quote, showing ${active + 1} of ${total}`}
            onClick={next}
            className="flex h-[26px] w-[4.16em] cursor-pointer items-center justify-center overflow-clip rounded-full bg-primary text-[12px] leading-none text-white [grid-area:count] md:h-[34px] md:text-[15px] lg:mt-30 lg:ml-40 lg:h-[clamp(36px,36px+(100vw-1024px)*6/896,42px)] lg:text-[clamp(15px,15px+(100vw-1024px)*3/896,18px)]"
          >
            <span className="whitespace-nowrap">
              <SlideCount active={active} total={total} totalClassName="max-lg:text-white/40" />
            </span>
          </button>

          <div className="relative mr-[25px] h-px self-center [grid-area:line] lg:mt-30 lg:mr-0 lg:ml-40 lg:w-[calc((100%-var(--space-40))*0.7505)]">
            <span aria-hidden="true" className="block h-full bg-black/10" />
          </div>

          <div
            className="relative mt-(--flow-20) grid [grid-area:quote] lg:mt-100 lg:ml-40 lg:max-w-[calc(100%-9vw-var(--space-40))]"
          >
            {data.items.map((item, i) => (
              <blockquote
                key={i}
                aria-hidden={i !== active}
                className={`${i === active ? "" : "invisible"} max-w-[28.2em] text-[20px] leading-[1.2] text-black [grid-area:1/1] lg:text-[clamp(20px,20px+(100vw-1024px)*10/896,30px)] lg:leading-[1.33333]`}
              >
                <p>{item.quote}</p>
              </blockquote>
            ))}
          </div>

          {/* its width follows the small text: 554px where that is 18px */}
          <div className="relative mt-[50px] grid py-[10px] text-[clamp(12px,12px+(100vw-420px)*3/604,15px)] [grid-area:author] lg:mt-80 lg:py-20 lg:ml-40 lg:w-[30.78em] lg:text-[clamp(15px,15px+(100vw-1024px)*3/896,18px)]">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-black/8" />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-black/8" />
            {data.items.map((item, i) => (
              <div
                key={i}
                aria-hidden={i !== active}
                className={`${i === active ? "" : "invisible"} [grid-area:1/1]`}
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
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
