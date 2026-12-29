"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import { servicesData } from "../data";
import NavButton from "@/app/components/common/NavButton";
import SectionTitle from "@/app/components/common/SectionTitle";
import { moveUp } from "@/app/components/common/motionVariants";
import { useCardEntrance } from "@/app/components/common/useCardEntrance";

type Props = {
  data: typeof servicesData;
};

// the services below xl: one card per service, in a slider that runs off the edge of the screen
const ServicesSlider = ({ data }: Props) => {
  const listRef = useRef<HTMLDivElement>(null);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = (s: SwiperType) => setEdge({ start: s.isBeginning, end: s.isEnd });

  useCardEntrance(listRef);

  return (
    <div className="container xl:hidden">
      <SectionTitle text={data.title} className="section-title" />
      <motion.p
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        variants={moveUp(0.07)}
        className="text-description mt-(--flow-10) max-w-[25em] text-secondary"
      >
        {data.description}
      </motion.p>
      <div className="mt-(--flow-15) flex gap-[10px]">
        <NavButton variant="dark" direction="prev" onClick={() => swiper?.slidePrev()} disabled={edge.start} />
        <NavButton variant="dark" direction="next" onClick={() => swiper?.slideNext()} disabled={edge.end} />
      </div>

      <div ref={listRef} className="mt-(--flow-20)">
        <Swiper
          slidesPerView="auto"
          spaceBetween={10}
          breakpoints={{ 768: { spaceBetween: 15 }, 1024: { spaceBetween: 20 } }}
          speed={800}
          grabCursor
          onSwiper={(s) => {
            setSwiper(s);
            update(s);
          }}
          onProgress={update}
          onResize={update}
          className="overflow-visible!"
        >
          {data.services.map((service) => (
            // 265px at 420px → 380px at 1280px
            <SwiperSlide key={service.title} className="h-auto! w-[clamp(265px,265px+(100vw-420px)*115/860,380px)]!">
              <article data-reveal="card" className="flex h-full flex-col overflow-hidden rounded-(--card-radius) bg-primary">
                <div data-reveal="media" className="relative aspect-[265/152] overflow-hidden [clip-path:inset(var(--clip,0%)_0_0_0)]">
                  <div data-reveal="zoom" className="absolute inset-0">
                    <Image src={service.image} alt="" fill sizes="(max-width: 767px) 320px, 380px" className="pointer-events-none object-cover" />
                  </div>
                </div>
                <div className="relative flex flex-1 flex-col justify-between gap-(--flow-20) p-(--flow-20)">
                  <Image src={data.background} alt="" fill sizes="380px" className="pointer-events-none object-cover" />
                  <div data-reveal="content" className="relative text-white">
                    <h3 className="text-subtitle">{service.title}</h3>
                    <p className="text-description mt-(--flow-10) max-w-[16.5em] text-white/70">{service.description}</p>
                  </div>
                  <span data-reveal="content" aria-hidden="true" className="relative flex size-[24px] items-center justify-center rounded-full bg-white md:size-[28px]">
                    <Image src="/assets/icons/common/right-top-arrow-primary.svg" alt="" width={20} height={20} className="pointer-events-none h-[7.2px] w-auto md:h-2.5" />
                  </span>
                </div>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
};

export default ServicesSlider;
