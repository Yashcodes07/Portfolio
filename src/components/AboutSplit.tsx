import { useEffect, useRef } from "react";
import "./AboutSplit.css";

/**
 * Scroll-driven "ABOUT ME" split reveal (sits between Story and AboutClothesline).
 *
 * The title is centred. As you scroll it splits: "ABOUT" slides left, "ME" slides
 * right, while a dark window opens from the centre and grows to fill the screen.
 * A spotlight beam fades out at the end, leaving the same dark colour that
 * AboutClothesline uses, so the hand-off is seamless.
 */

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function AboutSplit() {
  const root = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const right = useRef<HTMLSpanElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = root.current;
    const t = title.current;
    const l = left.current;
    const r = right.current;
    const s = scene.current;
    const b = beam.current;
    const h = hint.current;
    if (!section || !t || !l || !r || !s || !b || !h) return;

    // Reduced motion: CSS hides this whole section
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      const top = section.getBoundingClientRect().top;
      const scrollable = section.offsetHeight - window.innerHeight;
      const p = scrollable > 0 ? clamp01(-top / scrollable) : 0;

      // words slide apart
      const split = ease(clamp01((p - 0.05) / 0.75));
      const dx = split * window.innerWidth * 0.65;
      l.style.transform = `translate3d(${(-dx).toFixed(1)}px,0,0)`;
      r.style.transform = `translate3d(${dx.toFixed(1)}px,0,0)`;
      t.style.opacity = (1 - clamp01((split - 0.75) / 0.25)).toFixed(3);

      // dark window opens from the centre
      const open = ease(clamp01((p - 0.12) / 0.78));
      const inset = ((1 - open) * 50).toFixed(2);
      s.style.clipPath = `inset(${inset}% round ${((1 - open) * 28).toFixed(1)}px)`;

      // spotlight: brightens as the window opens, fades out at the very end
      const fadeOut = 1 - clamp01((p - 0.8) / 0.2);
      b.style.opacity = ((0.2 + 0.8 * open) * fadeOut).toFixed(3);

      h.style.opacity = (1 - clamp01(p / 0.08)).toFixed(3);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="abs" ref={root} aria-label="About me">
      <div className="abs__stage">
        <div className="abs__scene" ref={scene}>
          <div className="abs__beam" ref={beam} />
        </div>

        <h2 className="abs__title" ref={title} aria-label="About me">
          <span className="abs__w" ref={left} aria-hidden="true">
            About
          </span>
          <span className="abs__w" ref={right} aria-hidden="true">
            Me
          </span>
        </h2>

        <span className="abs__hint" ref={hint} aria-hidden="true">
          Scroll ↓
        </span>
      </div>
    </section>
  );
}