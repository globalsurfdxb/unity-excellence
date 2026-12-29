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

        {/* from lg a quote mark stands on either side of the text */}
        <div
          className="relative mt-[20px] grid grid-cols-[1fr_auto] [grid-template-areas:'line_count'_'quote_quote'] md:mt-50 lg:grid-cols-[23.66%_auto_1fr] lg:[grid-template-areas:'open_count_line'_'open_._quote']"
        >
          <div className="w-[44%] self-start [grid-area:open] max-lg:hidden">
            <Image src={data.marks.open} alt="" width={179} height={385} draggable={false} className="h-auto w-full" />
          </div>
          <div
            className="absolute top-0 right-0 max-lg:hidden mt-100 w-[7.57%] [grid-area:quote]"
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
              <SlideCount active={active} total={total} />
            </span>
          </button>

          <div className="relative mr-20 h-px self-center [grid-area:line] lg:mt-30 lg:mr-0 lg:ml-40 lg:w-[calc((100%-var(--space-40))*0.7505)]">
            <span aria-hidden="true" className="block h-full bg-black/10" />
          </div>

          <div
            className="relative mt-(--flow-20) grid [grid-area:quote] lg:mt-100 lg:ml-40 lg:max-w-[calc(100%-9vw-var(--space-40))]"
          >
            {data.items.map((item, i) => (
              <blockquote
                key={i}
                aria-hidden={i !== active}
                className={`${i === active ? "" : "invisible"} max-w-[28.2em] text-[20px] leading-[1.33333] text-black [grid-area:1/1] lg:text-[clamp(20px,20px+(100vw-1024px)*10/896,30px)]`}
              >
                <p>{item.quote}</p>
              </blockquote>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

export default Testimonials;
