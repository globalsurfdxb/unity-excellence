import Image from "next/image";
import Link from "next/link";

type Props = {
  image: string;
  title: string;
  category: string;
  date: string;
  href: string;
};

const NewsCard = ({ image, title, category, date, href }: Props) => {
  return (
    <Link href={href} data-reveal="card" className="group flex h-full flex-col overflow-hidden rounded-(--card-radius)">
      <div data-reveal="media" className="relative aspect-[265/132] overflow-hidden rounded-b-(--card-radius) md:aspect-[407/234] min-[1900px]:min-h-[234px] [clip-path:inset(var(--clip,0%)_0_0_0)]">
        <div data-reveal="zoom" className="absolute inset-0">
          <Image src={image} alt={title} fill className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
        </div>
      </div>

      <div className="relative isolate flex min-h-[142px] flex-1 md:min-h-[200px] lg:min-h-[240px] flex-col justify-between gap-[40px] overflow-hidden rounded-t-(--card-radius) bg-cream-background p-[20px] md:gap-40 md:p-30 3xl:min-h-[300px]">
        {/* navy fills drop from the top and rise from the bottom at once; each covers a little past the middle,
            so their curved edges meet and overlap, flattening as they land.
            they wait 2px beyond the edge, or rounding to whole pixels can leave a sliver showing */}
        <span
          aria-hidden
          className="absolute -inset-x-[15%] top-0 -z-10 h-[65%] -translate-y-[calc(100%+2px)] rounded-[0_0_50%_50%/0_0_60%_60%] bg-primary transition-[translate,border-radius] duration-300 ease-linear group-hover:translate-y-0 group-hover:rounded-none"
        />
        <span
          aria-hidden
          className="absolute -inset-x-[15%] bottom-0 -z-10 h-[65%] translate-y-[calc(100%+2px)] rounded-[50%_50%_0_0/60%_60%_0_0] bg-primary transition-[translate,border-radius] duration-300 ease-linear group-hover:translate-y-0 group-hover:rounded-none"
        />
        <h3 data-reveal="content" className="text-[clamp(15px,15px+(100vw-420px)*5/348,20px)] leading-[1.2] md:text-subtitle-sm transition-colors duration-300 group-hover:text-white group-hover:delay-75">{title}</h3>
        <div data-reveal="content" className="flex items-center justify-between gap-20 text-description-3 max-lg:text-[clamp(12px,12px+(100vw-420px)*2.8/604,14.8px)]">
          {/* below lg the pill has a set height: 26px at 420px → 40px at 1024px */}
          <span className="rounded-full border border-border-color px-[10px] py-[10px] max-h-[41px] whitespace-nowrap max-lg:flex max-lg:h-[clamp(26px,26px+(100vw-420px)*14/604,40px)] max-lg:items-center max-lg:py-0 text-secondary transition-colors duration-300 group-hover:border-white/40 group-hover:text-white group-hover:delay-200">
            {category}
          </span>
          <span className="text-secondary transition-colors duration-300 group-hover:text-white group-hover:delay-200">{date}</span>
        </div>
      </div>
    </Link>
  );
};

export default NewsCard;
