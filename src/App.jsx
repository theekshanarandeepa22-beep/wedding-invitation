import { useState, useEffect, useMemo, useRef } from "react";
import { CONFIG as C } from "./config.js";

const rnd = (a, b) => a + Math.random() * (b - a);

/* wing colours: [light, deep] */
const PALETTES = [
  ["#f9c9d6", "#e58ba4"],
  ["#f7e4a6", "#b98f3f"],
  ["#e3d2f6", "#a98bd6"],
  ["#c9e8f5", "#6fb0d3"],
  ["#ffd9bf", "#ef9467"],
];

function WingSet() {
  return (
    <g>
      <path className="w-up" d="M50 40 C58 6 96 -2 98 24 C99 40 70 46 50 42Z" />
      <path className="w-lo" d="M50 44 C72 46 92 54 84 69 C76 81 58 68 50 50Z" />
      <circle className="dot" cx="82" cy="22" r="6" />
      <circle className="dot" cx="75" cy="62" r="3.8" />
    </g>
  );
}

function Butterfly({ p = 0, className = "", style }) {
  const [a, b] = PALETTES[p % PALETTES.length];
  return (
    <svg className={"bfly " + className} viewBox="0 0 100 80" style={{ "--w1": a, "--w2": b, ...style }} aria-hidden="true">
      <g className="wings">
        <WingSet />
        <g transform="translate(100 0) scale(-1 1)">
          <WingSet />
        </g>
      </g>
      <ellipse cx="50" cy="44" rx="2.4" ry="15" fill="#5b3a45" />
      <path d="M49 30 Q44 18 40 14 M51 30 Q56 18 60 14" stroke="#5b3a45" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* butterflies drifting across the whole page */
function Flock() {
  const items = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        p: i,
        rtl: i % 2 === 1,
        top: rnd(4, 88),
        size: rnd(28, 54),
        dur: rnd(24, 40),
        delay: -rnd(0, 36),
        amp: rnd(40, 120),
        wob: rnd(3.5, 6.5),
        flap: rnd(0.26, 0.42),
      })),
    []
  );
  return (
    <div className="flock" aria-hidden="true">
      {items.map((b, i) => (
        <div key={i} className={"fly" + (b.rtl ? " rtl" : "")} style={{ top: b.top + "vh", animationDuration: b.dur + "s", animationDelay: b.delay + "s" }}>
          <div className="drift" style={{ "--amp": b.amp + "px", animationDuration: b.wob + "s" }}>
            <Butterfly p={b.p} style={{ width: b.size, "--flap": b.flap + "s", "--face": b.rtl ? "-90deg" : "90deg" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* one butterfly that follows the mouse (desktop only) */
function Follower() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer:fine)").matches) return;
    const el = ref.current;
    if (!el) return;
    let x = window.innerWidth / 2, y = window.innerHeight / 2, tx = x, ty = y, ang = 0, t = 0, raf;
    const move = (e) => { tx = e.clientX; ty = e.clientY; el.style.opacity = 1; };
    const loop = () => {
      t += 0.06;
      const dx = tx + 40 - x, dy = ty + 30 - y;
      x += dx * 0.045; y += dy * 0.045;
      if (Math.hypot(dx, dy) > 8) {
        const target = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        ang += (((target - ang + 540) % 360) - 180) * 0.12;
      }
      el.style.transform = `translate3d(${x - 22}px,${y - 18 + Math.sin(t) * 6}px,0) rotate(${ang}deg)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", move);
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div ref={ref} className="follower" aria-hidden="true">
      <Butterfly p={0} style={{ width: 44, "--flap": ".2s", "--face": "0deg" }} />
    </div>
  );
}

function Petals() {
  const items = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        gold: i % 4 === 0,
        left: Math.random() * 100,
        size: 9 + Math.random() * 12,
        dur: 9 + Math.random() * 9,
        delay: -Math.random() * 16,
        dx: Math.random() * 160 - 80 + "px",
      })),
    []
  );
  return (
    <div className="petals" aria-hidden="true">
      {items.map((p, i) => (
        <span
          key={i}
          className={"petal" + (p.gold ? " gold" : "")}
          style={{ left: p.left + "%", width: p.size, height: p.size, animationDuration: p.dur + "s", animationDelay: p.delay + "s", "--dx": p.dx }}
        />
      ))}
    </div>
  );
}

function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return setSeen(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={"reveal " + className + (seen ? " in" : "")}>{children}</div>;
}

function Countdown({ target }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  let s = Math.max(0, Math.floor((new Date(target).getTime() - now) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60); s %= 60;
  const pad = (n) => String(n).padStart(2, "0");
  return (
    <div className="count">
      <div><b>{d}</b><span>Days</span></div>
      <div><b>{pad(h)}</b><span>Hours</span></div>
      <div><b>{pad(m)}</b><span>Mins</span></div>
      <div><b key={s} className="pop">{pad(s)}</b><span>Secs</span></div>
    </div>
  );
}

function Family({ role, p }) {
  return (
    <div className="fam">
      <div className="eyebrow">{role}</div>
      <h3 className="serif">{p.name}</h3>
      <div className="parents">
        <span>Son/Daughter of</span>
        <b>{p.father}</b>
        <i>&amp;</i>
        <b>{p.mother}</b>
      </div>
    </div>
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const startMusic = () => {
    const a = audio.current;
    if (!a) return;
    a.volume = 0;
    a.play().then(() => {
      setPlaying(true);
      let v = 0;
      const t = setInterval(() => { v = Math.min(0.6, v + 0.04); a.volume = v; if (v >= 0.6) clearInterval(t); }, 150);
    }).catch(() => {});
  };
  const toggleMusic = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) { a.volume = 0.6; a.play().then(() => setPlaying(true)).catch(() => {}); }
    else { a.pause(); setPlaying(false); }
  };
  const tap = () => { if (open) return; setOpen(true); startMusic(); setTimeout(() => setGone(true), 2200); };

  return (
    <>
      <div className="bg" aria-hidden="true"><i className="b1" /><i className="b2" /><i className="b3" /></div>
      <Flock />
      <Petals />
      {open && <Follower />}
      <audio ref={audio} src="/music.mp3" loop preload="auto" />
      {open && (
        <button className={"music" + (playing ? " on" : "")} onClick={toggleMusic} aria-label={playing ? "Mute music" : "Play music"}>
          {playing ? "♪" : "♪̸"}
        </button>
      )}

      <div className={"stage" + (gone ? " gone" : "")}>
        <div className={"env" + (open ? " open" : "")} onClick={tap} role="button" aria-label="Open the invitation">
          <div className="back" />
          <div className="letter">
            <small className="eyebrow">Wedding Invitation</small>
            <span className="script gold-text">{C.groomShort} &amp; {C.brideShort}</span>
          </div>
          <div className="pocket"><i className="l" /><i className="r" /><i className="b" /></div>
          <div className="flap"><i /></div>
          <div className="seal"><span className="script">D&amp;R</span></div>
        </div>
        <div className="hint">{open ? "Opening…" : "Tap the envelope"}</div>
      </div>

      <main className={"inv" + (gone ? " show" : "")}>
        <section className="hero">
          {[1, 2, 3, 4, 5, 6].map((n) => <span key={n} className={"tw t" + n}>✦</span>)}
          <div className="eyebrow h-eyebrow" style={{ "--i": 0 }}>You Are Invited to Celebrate</div>
          <div className="spark gold-text h-spark" style={{ "--i": 1 }}>✦</div>
          <div className="photo" style={{ "--i": 2 }}><img src={C.photo} alt={C.groomShort + " and " + C.brideShort} /></div>
          <h1 className="names script gold-text h-names" style={{ "--i": 3 }}>
            {C.groomShort}<span className="amp">&amp;</span>{C.brideShort}
          </h1>
          <p className="intro serif h-intro" style={{ "--i": 4 }}>{C.intro}</p>
        </section>

        <div className="grid">
          <Reveal>
            <section className="card">
              <Butterfly className="perch calm" p={0} style={{ "--face": "18deg" }} />
              <div className="orn"><span /><b className="gold-text">✦</b><span /></div>
              <Family role="The Groom" p={C.groom} />
              <div className="divider gold-text">&amp;</div>
              <Family role="The Bride" p={C.bride} />
            </section>
          </Reveal>

          <Reveal>
            <section className="card dateCard">
              <Butterfly className="perch calm" p={2} style={{ "--face": "-16deg" }} />
              <h2 className="script gold-text">Save the Date</h2>
              <div className="eyebrow">{C.weekday}</div>
              <div className="bigdate">
                <span className="serif">{C.month}</span>
                <b className="gold-text">{C.day}</b>
                <span className="serif">{C.year}</span>
              </div>
              <div className="time">🕘 {C.timeText}</div>
              <Countdown target={C.dateISO} />
            </section>
          </Reveal>

          <Reveal className="span2">
            <section className="card venueCard">
              <Butterfly className="perch calm" p={1} style={{ "--face": "14deg" }} />
              <div className="venueText">
                <h2 className="script gold-text">Wedding Venue</h2>
                <div className="venue serif">{C.venue}</div>
              </div>
              <a className="btn" href={C.mapUrl} target="_blank" rel="noopener noreferrer">📍 View Location on Google Maps</a>
            </section>
          </Reveal>
        </div>

        <Reveal>
          <div className="foot script gold-text">We can’t wait to celebrate with you</div>
        </Reveal>
      </main>
    </>
  );
}
