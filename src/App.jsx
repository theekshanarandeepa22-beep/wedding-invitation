import { useState, useEffect, useMemo, useRef } from "react";
import { CONFIG as C } from "./config.js";

function Petals() {
  const items = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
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
      <Petals />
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
          <div className="eyebrow">You Are Invited to Celebrate</div>
          <div className="spark gold-text">✦</div>
          <div className="photo"><img src={C.photo} alt={C.groomShort + " and " + C.brideShort} /></div>
          <h1 className="names script gold-text">
            {C.groomShort}<span className="amp">&amp;</span>{C.brideShort}
          </h1>
          <p className="intro serif">{C.intro}</p>
        </section>

        <Reveal>
          <section className="card">
            <div className="orn"><span /><b className="gold-text">✦</b><span /></div>
            <Family role="The Groom" p={C.groom} />
            <div className="divider gold-text">&amp;</div>
            <Family role="The Bride" p={C.bride} />
          </section>
        </Reveal>

        <Reveal>
          <section className="card dateCard">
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

        <Reveal>
          <section className="card">
            <h2 className="script gold-text">Wedding Venue</h2>
            <div className="venue serif">{C.venue}</div>
            <a className="btn" href={C.mapUrl} target="_blank" rel="noopener noreferrer">📍 View Location on Google Maps</a>
          </section>
        </Reveal>

        <Reveal>
          <div className="foot script gold-text">We can’t wait to celebrate with you</div>
        </Reveal>
      </main>
    </>
  );
}
