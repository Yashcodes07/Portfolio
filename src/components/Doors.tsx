import { useEffect, useRef, useState } from "react";
import { DOORS } from "../data";
import "./Doors.css";

/**
 * Optional extra fields you can add to each item in DOORS:
 *   plate    – text on the brass nameplate (falls back to title)
 *   kicker   – small mono line under the title (falls back to blurb)
 *   services – checklist shown beside the open door (falls back to tags)
 */
type DoorData = (typeof DOORS)[number] & {
  plate?: string;
  kicker?: string;
  services?: string[];
};

// Muted door colours: navy, plum, sage, rust
const PALETTE = [
  { c: "#1d2b4a", d: "#0f1830" },
  { c: "#3f2a3a", d: "#25141f" },
  { c: "#5f7560", d: "#334234" },
  { c: "#9a4a2c", d: "#5a2514" },
];

// Timing of the click sequence (ms): door swings wide -> camera zooms in -> navigate
const ZOOM_START = 550;
const NAVIGATE_AT = 1450;

type Props = {
  /** Called after the zoom-in animation. Defaults to setting location.hash = door id. */
  onEnter?: (id: string) => void;
};

export default function Doors({ onEnter }: Props) {
  const [active, setActive] = useState<string | null>(null);
  const [entering, setEntering] = useState<string | null>(null);
  const [zooming, setZooming] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const pointer = useRef<string>("mouse");
  const timers = useRef<number[]>([]);
  const rowRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // Touch: tapping outside the row closes the open door
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !rowRef.current?.contains(e.target as Node)) {
        setActive(null);
      }
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const enter = (id: string, slot: HTMLElement | null) => {
    // zoom towards the centre of the door that was clicked
    if (slot && shellRef.current) {
      const s = slot.getBoundingClientRect();
      const r = shellRef.current.getBoundingClientRect();
      setOrigin(`${s.left - r.left + s.width / 2}px ${s.top - r.top + s.height * 0.55}px`);
    }
    setEntering(id);

    timers.current.push(window.setTimeout(() => setZooming(true), ZOOM_START));
    timers.current.push(
      window.setTimeout(() => {
        if (onEnter) onEnter(id);
        else window.location.hash = `/work/${id}`;
        setEntering(null);
        setZooming(false);
        setActive(null);
      }, NAVIGATE_AT)
    );
  };

  const click = (id: string, slot: HTMLElement | null) => {
    if (entering) return;
    // touch: first tap opens the door, second tap enters
    if (pointer.current === "touch" && active !== id) {
      setActive(id);
      return;
    }
    enter(id, slot);
  };

  return (
    <section className={`dx ${zooming ? "is-zooming" : ""}`} id="work">
      <div className="shell" ref={shellRef} style={{ transformOrigin: origin }}>
        <h2 className="h2">Magic happens behind the doors</h2>

        <div
          ref={rowRef}
          // other doors fade only while one is hovered; they come back to full colour on click
          className={`dx__row ${active && !entering ? "has-active" : ""}`}
          onMouseLeave={() => pointer.current === "mouse" && !entering && setActive(null)}
        >
          {(DOORS as DoorData[]).map((d, i) => {
            const tone = PALETTE[i % PALETTE.length];
            const isOpen = active === d.id || entering === d.id;
            const services = d.services ?? d.tags;
            return (
              <div
                key={d.id}
                className={[
                  "dx-slot",
                  isOpen ? "is-active" : "",
                  entering === d.id ? "is-entering" : "",
                  i >= DOORS.length / 2 ? "is-flip" : "",
                ].join(" ")}
                style={{ ["--c" as string]: tone.c, ["--cd" as string]: tone.d }}
                onPointerEnter={(e) => {
                  pointer.current = e.pointerType;
                  if (e.pointerType === "mouse" && !entering) setActive(d.id);
                }}
              >
                <div className="dx-stage">
                  <button
                    type="button"
                    className={`dx-door ${isOpen ? "is-open" : ""}`}
                    onPointerDown={(e) => (pointer.current = e.pointerType)}
                    onKeyDown={() => (pointer.current = "mouse")}
                    onFocus={() => !entering && setActive(d.id)}
                    onBlur={() => pointer.current === "mouse" && setActive(null)}
                    onClick={(e) => click(d.id, e.currentTarget.closest(".dx-slot"))}
                    aria-expanded={isOpen}
                    aria-label={`${d.title} — open door`}
                  >
                    <span className="dx-frame" />
                    <span className="dx-room" />
                    <span className="dx-leaf">
                      <span className="dx-plate">{d.plate ?? d.title}</span>
                      <span className="dx-knob" />
                      <span className="dx-key" />
                    </span>
                  </button>
                  <span className="dx-enter" aria-hidden="true">
                    Click to enter
                  </span>
                </div>

                <div className="dx-info" aria-hidden={!isOpen}>
                  <h3>{d.title}</h3>
                  <p className="dx-kicker">{d.kicker ?? d.blurb}</p>
                  <ul>
                    {services.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="dx__hint">Hover a door to peek inside · tap on touch screens</p>
    </section>
  );
}