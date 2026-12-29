"use client";

import Image from "next/image";
import { surveyData } from "../data";
import CommonButton from "@/app/components/common/CommonButton";
import SectionTitle from "@/app/components/common/SectionTitle";
import { moveUp } from "@/app/components/common/motionVariants";
import { motion } from "motion/react";

type Props = {
  data: typeof surveyData;
};

const Survey = ({ data }: Props) => {
  return (
    <section className="grid md:min-h-[calc(50vw*668/960)] md:grid-cols-2">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
        className="relative isolate z-10 aspect-[390/260] overflow-hidden rounded-b-[5px] bg-linear-[104.56deg] from-primary from-[56.21%] to-primary-light to-[154.81%] md:aspect-auto md:rounded-l-none md:rounded-r-[10px]"
      >
        <motion.div
          variants={{ hidden: { clipPath: "inset(0% 100% 0% 0%)" }, show: { clipPath: "inset(0% 0% 0% 0%)" } }}
          transition={{ duration: 1.25, ease: [0.76, 0, 0.24, 1] }}
          className="absolute inset-0"
        >
          <Image src={data.image} alt={data.imageAlt} fill className="object-cover" />
          <div className="absolute inset-0 bg-linear-[238.59deg] from-primary/0 from-[22.02%] to-primary/60 to-100%" />
        </motion.div>
      </motion.div>

      {/* reaches a little under the image, so its colour shows behind the image's round corners */}
      <div className="flex flex-col justify-center max-md:-mt-[5px] md:-ml-[15px] bg-linear-[255.44deg] from-primary from-[56.21%] to-primary-light to-[154.81%] px-[16px] pt-[55px] pb-[50px] text-white md:py-100 md:pr-30 md:pl-100 lg:pl-120 3xl:pl-[135px]">
        <SectionTitle text={data.title} className="hero-title max-md:[&_br]:hidden" />
        <motion.p
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={moveUp(0.07)}
          className="text-description mt-[10px] max-w-[40ch] md:mt-20 text-white/70"
        >
          {data.description}
        </motion.p>
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={moveUp(0.15)}
          className="mt-[20px] md:mt-40"
          >
          <CommonButton label={data.button.label} href={data.button.href} />
        </motion.div>
      </div>
    </section>
  );
};

export default Survey;
