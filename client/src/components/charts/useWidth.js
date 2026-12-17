import { useLayoutEffect, useRef, useState } from "react";

// Measures an element's width, so charts draw at real pixel size
// (text stays crisp and never stretches like a scaled viewBox would).
export function useWidth(initial = 640) {
  const ref = useRef(null);
  const [width, setWidth] = useState(initial);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
}
