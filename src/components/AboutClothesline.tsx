import { useEffect, useRef } from "react";
import "./AboutClothesline.css";

/**
 * Scroll-pinned "photos on a clothesline" gallery.
 * Vertical scroll pins the section, then slides the photos sideways along the line.
 *
 * Put your photos in /public/about/ and edit PHOTOS.
 */
const PHOTOS = [
  { src: "/about/4.png", alt: "Yash, photo 4", tilt: 3 },
  { src: "/about/6.png", alt: "Yash, photo 6", tilt: 2 },
  { src: "/about/3.jpeg", alt: "Yash, photo 3", tilt: -2 },
  { src: "/about/5.png", alt: "Yash, photo 5", tilt: -3 },
  { src: "/about/10.png", alt: "Yash, photo 10", tilt: -3 },
  { src: "/about/1.jpeg", alt: "Yash, photo 1", tilt: -3 },
   { src: "/about/7.png", alt: "Yash, photo 7", tilt: -3 },
   { src: "/about/8.png", alt: "Yash, photo 8", tilt: 2 },
    { src: "/about/11.png", alt: "Yash, photo 11", tilt: 2 },
   { src: "/about/9.png", alt: "Yash, photo9", tilt: -3 }
];

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

type Props = { tone?: "dark" | "light" };

export default function AboutClothesline({ tone = "dark" }: Props) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = root.current;
    const trk = track.current;
    const progress = bar.current;
    if (!section || !trk || !progress) return;

    // Reduced motion: CSS turns this into a normal horizontal scroller
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let maxX = 0;
    let raf = 0;

    const update = () => {
      raf = 0;
      const top = section.getBoundingClientRect().top;
      const scrollable = section.offsetHeight - window.innerHeight;
      const p = scrollable > 0 ? clamp01(-top / scrollable) : 0;

      trk.style.transform = `translate3d(${(-p * maxX).toFixed(1)}px,0,0)`;
      progress.style.transform = `scaleX(${p.toFixed(4)})`;

      // gentle sway around each photo's base tilt
      cards.current.forEach((el, i) => {
        if (!el) return;
        const sway = Math.sin(p * Math.PI * 6 + i) * 1.5;
        el.style.transform = `rotate(${(PHOTOS[i].tilt + sway).toFixed(2)}deg)`;
      });
    };

    const measure = () => {
      maxX = Math.max(0, trk.offsetWidth - window.innerWidth);
      // vertical scroll distance = horizontal distance to travel
      section.style.height = `${window.innerHeight + maxX}px`;
      update();
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure();
    const ro = new ResizeObserver(measure); // re-measure when images finish loading
    ro.observe(trk);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      if (raf) cancelAnimationFrame(raf);
      section.style.height = "";
    };
  }, []);

  return (
    <section className={`cl cl--${tone}`} id="about" ref={root}>
      <div className="cl__pin">
        <div className="shell cl__head">
          <p className="eyebrow cl__eyebrow">About me</p>
          <div className="cl__intro">
            <h2 className="cl__h">
              Hi, I&apos;m Yash<span className="cl__dot">.</span>
            </h2>
            <ul className="cl__tags" aria-label="A few things about me">
              <li>Cinephile</li>
              <li>Traveller</li>
              <li>ML engineer</li>
              <li>Rebel coder</li>
            </ul>
          </div>

          <div className="cl__copy">
  <p>
    I&apos;m a cinephile, a traveller and, above all, a rebel coder. I&apos;ve never
    had much patience for learning by the book. I&apos;d rather break things, rebuild
    them better, and keep whatever survives.
  </p>
  <p>
    Most of what I know came from late-night debugging, half-working prototypes, and
    projects I was probably not ready to build.
  </p>
  <p>
    I&apos;m an ML engineer in the making. I fine-tune models, build RAG agents, and
    ship products people can actually click on. Away from the screen, I&apos;m chasing
    a good frame, a great story, or a far horizon.
  </p>
</div>
        </div>

        <div className="cl__track" ref={track}>
          <div className="cl__line" aria-hidden="true" />
          {PHOTOS.map((p, i) => (
            <div
              className="cl__card"
              key={p.src}
              ref={(el) => {
                cards.current[i] = el;
              }}
              style={{ transform: `rotate(${p.tilt}deg)` }}
            >
              <span className="cl__pinclip" aria-hidden="true" />
              <img className="cl__img" src={p.src} alt={p.alt} draggable={false} />
            </div>
          ))}
          <div className="cl__end" aria-hidden="true" />
        </div>

        <div className="cl__prog" aria-hidden="true">
          <span className="cl__bar">
            <b ref={bar} />
          </span>
          <span className="cl__hint">Scroll →</span>
        </div>
      </div>
    </section>
  );
}