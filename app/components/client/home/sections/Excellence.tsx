"use client";

import { Fragment } from "react";
import Image from "next/image";
import { excellenceData } from "../data";
import SectionTitle from "@/app/components/common/SectionTitle";
import EdgeLine from "@/app/components/common/EdgeLine";
import { moveLeft, moveRight, moveUp } from "@/app/components/common/motionVariants";
import { motion } from "motion/react";

type Props = {
  data: typeof excellenceData;
};

const Excellence = ({ data }: Props) => {
  const count = data.features.length;
  // index where the bottom row starts: its last one or two items
  const lastRow = count - (count % 2 || 2);

  return (
    // tighter than the other sections on phones: 50px, easing to the shared spacing at md
    <section className="overflow-x-clip bg-cream-background section-spacing max-md:py-[clamp(50px,50px+(100vw-420px)*30/348,80px)]">
      <div className="container flex flex-col gap-[clamp(30px,30px+(100vw-420px)*19/348,49px)] md:gap-80 lg:flex-row lg:justify-between">
        <div>
          <SectionTitle text={data.title} className="section-title max-md:[&_br]:hidden" />
          <motion.p
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={moveUp(0.07)}
            className="text-description mt-[10px] max-w-[47ch] md:mt-20 text-secondary"
          >
            {data.description}
          </motion.p>
        </div>

        {/* below md: icon above title, the first column as wide as its text, and one line across each row;
            from md: icon beside title, with a line over each item */}
        <ul className="grid grid-cols-[auto_1fr] gap-x-[min(42px,100vw-283px)] sm:grid-cols-2 md:gap-x-30">
          {data.features.map((feature, i) => (
            <Fragment key={feature.title}>
              {i % 2 === 0 && (
                <li role="presentation" className={`col-span-2 md:hidden ${i === 0 ? "" : "mt-[25px]"}`}>
                  <EdgeLine height="h-[8.77px]" delay={i * 0.12} />
                </li>
              )}
              <li className="min-[1900px]:min-w-[408px]">
                <EdgeLine delay={i * 0.12} className="max-md:hidden" />
                {/* the bottom row needs no space under it, the section padding takes over */}
                <div className={`flex flex-col items-start gap-[15px] pt-[5px] md:flex-row md:items-center md:gap-30 md:pt-30 md:pr-30 lg:pr-20 ${i >= lastRow ? "" : "md:pb-60"}`}>
                  {/* icon and title close in on each other: icon from the left, title from the right */}
                  <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={moveRight(i * 0.12, 20)} className="flex-shrink-0">
                    <Image
                      src={feature.icon}
                      alt=""
                      width={50}
                      height={50}
                      className="h-[30px] w-auto pointer-events-none md:h-[42px] lg:h-[50px]"
                    />
                  </motion.div>
                  <motion.span initial="hidden" whileInView="show" viewport={{ once: true }} variants={moveLeft(i * 0.12, 20)} className="text-[clamp(15px,15px+(100vw-420px)*7/348,22px)] leading-[1.2] md:text-subtitle">
                    {feature.title}
                  </motion.span>
                </div>
              </li>
            </Fragment>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Excellence;
