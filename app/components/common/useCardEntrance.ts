import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";

// entrance for a list of cards, marked inside it with data-reveal: "card", and in each "media", "zoom" (within media) and "content"
export const useCardEntrance = (listRef: RefObject<HTMLElement | null>) => {
  // cards rise in one after another: the image wipes up while zooming out, then the text follows
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-reveal="card"]');
      gsap.set(cards, {
        y: 120,
        rotate: 3,
        opacity: 0,
        transformOrigin: "0% 100%",
      });
      gsap.set('[data-reveal="media"]', { "--clip": "100%" });
      gsap.set('[data-reveal="zoom"]', { scale: 1.35 });
      gsap.set('[data-reveal="content"]', { y: 30, opacity: 0 });

      const tl = gsap.timeline({ paused: true });
      cards.forEach((card, i) => {
        const at = i * 0.14;
        tl.to(
          card,
          {
            y: 0,
            rotate: 0,
            opacity: 1,
            duration: 1.2,
            ease: "power4.out",
            clearProps: "transform,opacity",
          },
          at,
        )
          .to(
            card.querySelector('[data-reveal="media"]'),
            {
              "--clip": "0%",
              duration: 1.2,
              ease: "power4.inOut",
              clearProps: "--clip",
            },
            at,
          )
          .to(
            card.querySelector('[data-reveal="zoom"]'),
            {
              scale: 1,
              duration: 1.6,
              ease: "power3.out",
              clearProps: "transform",
            },
            at,
          )
          .to(
            card.querySelectorAll('[data-reveal="content"]'),
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: "power3.out",
              stagger: 0.1,
              clearProps: "transform,opacity",
            },
            at + 0.45,
          );
      });

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          tl.play();
        },
        { rootMargin: "0px 0px -20% 0px" },
      );
      observer.observe(list);
      return () => observer.disconnect();
    }, list);

    return () => ctx.revert();
  }, [listRef]);
};
