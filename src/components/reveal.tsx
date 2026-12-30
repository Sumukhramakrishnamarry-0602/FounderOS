"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Fades cards and sections in as they scroll into view.
export default function Reveal() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anims = new Map<Element, Animation>();
    const io = new IntersectionObserver((list) => list.forEach((e) => {
      if (!e.isIntersecting) return;
      anims.get(e.target)?.play(); io.unobserve(e.target);
    }), { threshold: 0.1 });
    document.querySelectorAll<HTMLElement>(".panel, .reveal").forEach((el, i) => {
      const a = el.animate([{ opacity: 0, translate: "0 36px", scale: 0.97 }, { opacity: 1, translate: "0 0", scale: 1 }],
        { duration: 700, delay: (i % 4) * 90, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
      a.pause(); anims.set(el, a); io.observe(el);
    });
    return () => { io.disconnect(); anims.forEach((a) => a.cancel()); };
  }, [path]);
  return null;
}
