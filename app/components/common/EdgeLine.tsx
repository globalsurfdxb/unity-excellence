"use client";

import { useEffect, useRef, useState } from "react";
import { isFooterRevealing, onFooterReveal } from "./footerReveal";

type Props = {
  height?: string;
  color?: string;
  delay?: number;
  direction?: "left" | "center";
  className?: string;
};

// rounded top rule that draws in once it scrolls into view: left to right, or out from the centre to both ends
const EdgeLine = ({ height = "h-[10px]", color = "border-primary/10", delay = 0, direction = "left", className = "" }: Props) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const line = ref.current;
    if (!line) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDrawn(true);
      return;
    }

    // in view isn't enough: the footer sits under the page and is only revealed as content scrolls off,
    // so wait until nothing else sits over the line's centre (checked against the parent, as the clipped line itself can't be hit)
    // in the footer, skip the measuring until the content starts to uncover it
    const inFooter = !!line.closest("footer");
    let frame = 0;
    let retry = 0;
    const check = () => {
      frame = 0;
      if (inFooter && !isFooterRevealing()) return;
      const rect = line.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.9) return;
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (!hit || !line.parentElement?.contains(hit)) {
        // text sliding into place can pass over the line, and there may be no more scrolling to look again on
        if (!inFooter) {
          clearTimeout(retry);
          retry = window.setTimeout(onScroll, 200);
        }
        return;
      }
      stop();
      setDrawn(true);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    const offReveal = inFooter ? onFooterReveal(onScroll) : undefined;
    const stop = () => {
      offReveal?.();
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      clearTimeout(retry);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
      } else {
        window.removeEventListener("scroll", onScroll);
        clearTimeout(retry);
      }
    });
    observer.observe(line);
    return stop;
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      style={{
        clipPath: drawn ? "inset(0 0 0 0)" : direction === "center" ? "inset(0 50% 0 50%)" : "inset(0 100% 0 0)",
        transitionDelay: `${delay}s`,
      }}
      className={`block rounded-t-[10px] border-t transition-[clip-path] duration-[1200ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${height} ${color} ${className}`}
    />
  );
};

export default EdgeLine;
