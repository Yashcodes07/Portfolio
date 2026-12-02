import { useEffect, useRef, type ReactNode } from "react";
import "./AboutSplit.css";
import AboutClothesline from "./AboutClothesline";

// AboutSplit v7: renders the About section itself, beam stays visible behind it

/**
 * Use this INSTEAD of <AboutClothesline /> in Story.tsx (it renders the clothesline itself):
 *
 *   <AboutSplit />
 *
 * 1. "ABOUT ME" splits: "ABOUT" slides left, "ME" slides right.
 * 2. A dark window opens from the centre; a spotlight beam comes in from the top right.
 * 3. A glowing, limp person floats in the beam and is drawn up towards the light.
 * 4. The person fades, but the dark scene and the beam stay pinned behind the About
 *    section, which scrolls in over them (the beam dims to AMBIENT so text stays readable).
 */

// Optional: drop a transparent cut-out at /public/about/person.png and set this
// to "/about/person.png" to replace the built-in silhouette.
const PERSON_SRC = "";

const BEAM_ANGLE = 30; // deg the beam leans from straight down towards the left (keep in sync with the CSS)
const HEAD_UP = 4; // deg the head tips up from horizontal (the figure is drawn flat; the beam's lean is cancelled in update())
const AMBIENT = 0.38; // beam strength behind the About section: 0 = off, 1 = full (above ~0.5 text gets hard to read)

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Props = { children?: ReactNode };

export default function AboutSplit({ children }: Props) {
  const spacer = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const right = useRef<HTMLSpanElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const person = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const track = spacer.current;
    const t = title.current;
    const l = left.current;
    const r = right.current;
    const s = scene.current;
    const b = beam.current;
    const pe = person.current;
    const h = hint.current;
    if (!track || !t || !l || !r || !s || !b || !pe || !h) return;

    // Reduced motion: CSS hides the stage, the About section shows on its own
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      const H = window.innerHeight;
      const top = track.getBoundingClientRect().top;
      const scrollable = track.offsetHeight - H;
      const p = scrollable > 0 ? clamp01(-top / scrollable) : 0;

      // 1. words slide apart
      const split = ease(clamp01((p - 0.05) / 0.55));
      const dx = split * window.innerWidth * 0.65;
      l.style.transform = `translate3d(${(-dx).toFixed(1)}px,0,0)`;
      r.style.transform = `translate3d(${dx.toFixed(1)}px,0,0)`;
      t.style.opacity = (1 - clamp01((split - 0.75) / 0.25)).toFixed(3);

      // 2. dark window opens from the centre
      const open = ease(clamp01((p - 0.1) / 0.55));
      const inset = ((1 - open) * 50).toFixed(2);
      s.style.clipPath = `inset(${inset}% round ${((1 - open) * 28).toFixed(1)}px)`;

      // beam: full strength for the person scene, then settles to AMBIENT and stays on
      const settle = ease(clamp01((p - 0.78) / 0.22));
      const base = 0.25 + 0.75 * open;
      b.style.opacity = (base * (1 - (1 - AMBIENT) * settle)).toFixed(3);

      // 3. person appears in the beam, is drawn up it towards the light, then fades
      // D is the distance along the beam measured from the light source.
      const fadeOut = 1 - clamp01((p - 0.86) / 0.12);
      const appear = ease(clamp01((p - 0.48) / 0.14));
      const rise = ease(clamp01((p - 0.52) / 0.38));
      const D = H * (0.95 - 0.4 * rise);
      const scale = 1 - 0.15 * rise;
      // net on-screen rotation = BEAM_ANGLE (rig) + tilt = HEAD_UP + a slow drift, so he stays nearly horizontal
      const tilt = -BEAM_ANGLE + HEAD_UP + Math.sin(p * 20) * 3;
      pe.style.opacity = (appear * fadeOut).toFixed(3);
      pe.style.transform = `translate(0px, ${D.toFixed(1)}px) translate(-50%, -50%) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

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
    <div className="abf">
      {/* pinned stage: stays on screen behind everything until the About section ends */}
      <section className="abs__stage" aria-label="About me">
        <div className="abs__scene" ref={scene}>
          {/* everything inside the rig is laid out along the beam: local "down" = along the light */}
          <div className="abs__rig" style={{ transform: `rotate(${BEAM_ANGLE}deg)` }}>
            <div className="abs__beam" ref={beam}>
              <i className="abs__cone" />
              <i className="abs__cone abs__cone--core" />
            </div>

            <div className="abs__person" ref={person}>
              {PERSON_SRC ? (
                <img src={PERSON_SRC} alt="" draggable={false} />
              ) : (
                <svg viewBox="0 0 380 240" aria-hidden="true">
                  <defs>
                    <linearGradient id="abs-lit" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="380" y2="240">
                      <stop offset="0" stopColor="#ffffff" />
                      <stop offset="1" stopColor="#e4e0d7" />
                    </linearGradient>
                  </defs>
                  <g fill="none" stroke="url(#abs-lit)" strokeLinecap="round" strokeLinejoin="round">
                    {/* far arm + far leg, slightly dimmer, behind the body */}
                    <g opacity="0.82">
                      <g className="abs__arm">
                        <path d="M138 90 L144 134 L150 162" strokeWidth="15" />
                        <circle cx="150" cy="169" r="9" fill="url(#abs-lit)" stroke="none" />
                      </g>
                      <g className="abs__leg">
                        <path d="M246 84 C280 104 294 146 298 188" strokeWidth="27" />
                        <path d="M298 188 L328 198" strokeWidth="15" />
                      </g>
                    </g>
                    {/* neck + back arching into the legs */}
                    <path d="M70 62 L100 62" strokeWidth="20" />
                    <path d="M98 62 C160 50 226 56 264 92" strokeWidth="58" />
                    <path d="M108 62 L170 58" strokeWidth="62" />
                    {/* near leg + foot */}
                    <g className="abs__leg">
                      <path d="M258 90 C292 112 306 150 312 194" strokeWidth="31" />
                      <path d="M312 194 L346 205" strokeWidth="17" />
                    </g>
                    {/* near arm + hand, dangling */}
                    <g className="abs__arm">
                      <path d="M112 86 L114 134 L120 168" strokeWidth="17" />
                      <circle cx="120" cy="175" r="10.5" fill="url(#abs-lit)" stroke="none" />
                    </g>
                  </g>
                  {/* head, hanging forward */}
                  <ellipse cx="52" cy="72" rx="25" ry="28" fill="url(#abs-lit)" transform="rotate(-12 52 72)" />
                </svg>
              )}
            </div>
          </div>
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
      </section>

      {/* scrolls over the stage: first the spacer (the split animation plays while it passes), then the About section */}
      <div className="abf__flow">
        <div className="abs__spacer" ref={spacer} aria-hidden="true" />
        {children ?? <AboutClothesline />}
      </div>
    </div>
  );
}