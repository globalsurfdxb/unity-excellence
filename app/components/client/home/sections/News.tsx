"use client";

import { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { newsData } from "../data";
import CommonButton from "@/app/components/common/CommonButton";
import NewsCard from "@/app/components/common/NewsCard";
import SectionTitle from "@/app/components/common/SectionTitle";
import { useCardEntrance } from "@/app/components/common/useCardEntrance";

type Props = {
  data: typeof newsData;
};

const News = ({ data }: Props) => {
  const listRef = useRef<HTMLDivElement>(null);
  // whether the cards overflow and the slider can be dragged; Swiper locks it where they all fit
  const [draggable, setDraggable] = useState(false);

  useCardEntrance(listRef);

  return (
    <section className="section-spacing overflow-hidden">
      <div className="container">
        <div className="flex items-center justify-between gap-20">
          <SectionTitle text={data.title} className="section-title" />
          <div className="max-md:hidden">
            <CommonButton label={data.button.label} href={data.button.href} variant="dark" />
          </div>
        </div>

        <div ref={listRef} className="mt-[20px] md:mt-50">
          <Swiper
            grabCursor
            onSwiper={(swiper) => setDraggable(!swiper.isLocked)}
            onLock={() => setDraggable(false)}
            onUnlock={() => setDraggable(true)}
            className={`{ ${draggable ? "[&_a]:cursor-grab [&_a:active]:cursor-grabbing" : "" } max-md:!overflow-visible`}
            // below md the cards set their own width
            slidesPerView="auto"
            speed={800}
            spaceBetween={14}
            breakpoints={{
              768: { slidesPerView: 2, spaceBetween: 20 },
              950: { slidesPerView: 3, spaceBetween: 15 },
              1024: { slidesPerView: 3, spaceBetween: 24 },
              1280: { slidesPerView: 4, spaceBetween: 30 },
              1780: { slidesPerView: 4, spaceBetween: 32 },
            }}
          >
            {data.news.map((item) => (
              <SwiperSlide key={item.title} className="h-auto! max-md:w-[clamp(265px,265px+(100vw-420px)*65/348,330px)]!">
                <NewsCard {...item} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* below md the button follows the cards instead of sitting beside the title */}
        <div className="mt-[20px] md:hidden">
          <CommonButton label={data.button.label} href={data.button.href} variant="dark" />
        </div>
      </div>
    </section>
  );
};

export default News;
