import { useRef, type PointerEvent } from "react";

// how far a finger or the mouse has to travel sideways to count
const SWIPE = 50;

// handlers for an element that is swiped or dragged sideways: 1 is to the next slide, -1 to the one before
export const useSwipe = (onSwipe: (dir: 1 | -1) => void) => {
  const start = useRef<{ x: number; y: number } | null>(null);

  return {
    onPointerDown: (e: PointerEvent) => {
      start.current = e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
    },
    onPointerUp: (e: PointerEvent) => {
      if (!start.current) return;
      const dx = e.clientX - start.current.x;
      const dy = e.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy)) return;
      onSwipe(dx < 0 ? 1 : -1);
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
};
