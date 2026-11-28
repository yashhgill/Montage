import { useEffect, useRef } from "react";

export default function CursorGlow() {
  const glowRef = useRef(null);

  useEffect(() => {
    // Mouse only: skip phones, tablets and any touch-first device
    if (window.matchMedia("(max-width: 767px)").matches || window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let tx = -200, ty = -200, cx = -200, cy = -200;

    // Only animate while the cursor is catching up, so an idle page does no work
    const tick = () => {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      if (glowRef.current) glowRef.current.style.transform = `translate3d(${cx - 200}px, ${cy - 200}px, 0)`;
      if (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) raf = requestAnimationFrame(tick);
      else raf = 0;
    };
    const onMove = (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[60] w-[400px] h-[400px] rounded-full"
      style={{
        background: "radial-gradient(circle, rgba(0,240,255,0.06) 0%, rgba(255,45,212,0.03) 40%, transparent 70%)",
        willChange: "transform",
      }}
    />
  );
}
