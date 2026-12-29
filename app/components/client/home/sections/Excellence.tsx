"use client";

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
  // index where the bottom row starts: just the last item in one column, the last one or two from sm's two columns
  const lastRowSm = count - (count % 2 || 2);

  return (
    // tighter than the other sections on phones: 50px, easing to the shared spacing at md
    <section className="bg-cream-background section-spacing max-md:py-[clamp(50px,50px+(100vw-420px)*30/348,80px)]">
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

        <ul className="grid gap-x-30 sm:grid-cols-2">
          {data.features.map((feature, i) => (
            <li key={feature.title} className="min-[1900px]:min-w-[408px]">
              <EdgeLine delay={i * 0.12} />
              {/* the bottom row needs no space under it, the section padding takes over */}
              <div className={`flex items-center gap-20 pt-30 sm:pr-30 md:gap-30 lg:pr-50 ${i === count - 1 ? "" : i >= lastRowSm ? "pb-30 sm:pb-0" : "pb-30 md:pb-60"}`}>
                {/* icon and title close in on each other: icon from the left, title from the right */}
                <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={moveRight(i * 0.12, 20)} className="flex-shrink-0">
                  <Image
                    src={feature.icon}
                    alt=""
                    width={50}
                    height={50}
                    className="h-[36px] w-auto pointer-events-none md:h-[42px] lg:h-[50px]"
                  />
                </motion.div>
                <motion.span initial="hidden" whileInView="show" viewport={{ once: true }} variants={moveLeft(i * 0.12, 20)} className="text-subtitle">
                  {feature.title}
                </motion.span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Excellence;
