import { useState, useEffect, useMemo, useRef } from "react";
import { CONFIG as C } from "./config.js";

const rnd = (a, b) => a + Math.random() * (b - a);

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
        <i>&</i>
        <b>{p.mother}</b>
      </div>
    </div>
  );
}

/* ==================== DEDICATED ADMIN PANEL ==================== */
function AdminPanel({ onExit }) {
  const [pin, setPin] = useState(() => sessionStorage.getItem("wed_admin_pin") || "");
  const [authed, setAuthed] = useState(false);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [sideFilter, setSideFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  const fetchAdminData = async (adminPin) => {
    if (!C.scriptUrl || C.scriptUrl.includes("COPY")) {
      setErr("Please configure scriptUrl in src/config.js first.");
      return;
    }
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`${C.scriptUrl}?action=admin&pin=${encodeURIComponent(adminPin)}`);
      const json = await res.json();
      if (json.ok) {
        setRecords(json.records || []);
        setAuthed(true);
        sessionStorage.setItem("wed_admin_pin", adminPin);
      } else {
        setErr(json.error || "Invalid PIN");
        setAuthed(false);
      }
    } catch (e) {
      setErr("Network error connecting to Google Sheets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pin) fetchAdminData(pin);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    fetchAdminData(pin);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this guest entry from Google Sheets?")) return;
    setLoading(true);
    try {
      await fetch(C.scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "delete", pin, id }),
      });
      await fetchAdminData(pin);
    } catch (e) {
      alert("Failed to delete entry.");
      setLoading(false);
    }
  };

  const exportCSV = () => {
    const headers = ["Timestamp", "Name", "Phone", "Side", "Status", "Guests", "Meal", "Wish"];
    const csvRows = [
      headers.join(","),
      ...filtered.map((r) =>
        [r.timestamp, r.name, r.phone, r.side, r.status, r.guests, r.meal, r.wish]
          .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
          .join(",")
      ),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Wedding-Guest-List-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const stats = useMemo(() => {
    const attending = records.filter((r) => r.status === "Attending");
    const declined = records.filter((r) => r.status !== "Attending");
    const totalHeads = attending.reduce((sum, r) => sum + (Number(r.guests) || 0), 0);
    const groomHeads = attending.filter((r) => r.side === "Groom's Side").reduce((s, r) => s + (Number(r.guests) || 0), 0);
    const brideHeads = attending.filter((r) => r.side === "Bride's Side").reduce((s, r) => s + (Number(r.guests) || 0), 0);
    return { totalResponses: records.length, totalHeads, groomHeads, brideHeads, declinedCount: declined.length };
  }, [records]);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (sideFilter !== "All" && r.side !== sideFilter) return false;
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match = (r.name || "").toLowerCase().includes(q) || (r.phone || "").toLowerCase().includes(q) || (r.wish || "").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [records, sideFilter, statusFilter, search]);

  if (!authed) {
    return (
      <div className="admin-wrap">
        <div className="bg" aria-hidden="true"><i className="b1" /><i className="b2" /><i className="b3" /></div>
        <div className="admin-login card">
          <div className="eyebrow">Couple Dashboard</div>
          <h2 className="script gold-text" style={{ fontSize: 46, margin: "8px 0" }}>{C.groomShort} & {C.brideShort}</h2>
          <p style={{ fontSize: 13, color: "var(--soft)", marginBottom: 20 }}>Enter Admin PIN to view Google Sheets RSVPs</p>
          <form onSubmit={handleLogin} className="rsvp-form">
            <input
              type="password"
              className="inp"
              placeholder="Enter PIN (e.g. 2026)"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              style={{ textAlign: "center", letterSpacing: "0.3em", fontSize: 18 }}
              required
            />
            {err && <div style={{ color: "#c0392b", fontSize: 13 }}>{err}</div>}
            <button type="submit" className="btn" style={{ justifyContent: "center" }} disabled={loading}>
              {loading ? "Verifying…" : "Unlock Admin Panel"}
            </button>
            <button type="button" onClick={onExit} className="link-btn">← Back to Wedding Invitation</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-wrap">
      <div className="bg" aria-hidden="true"><i className="b1" /><i className="b2" /></div>
      <div className="admin-container">
        <header className="admin-header card">
          <div>
            <div className="eyebrow">Wedding RSVP Management</div>
            <h1 className="script gold-text" style={{ fontSize: 44, margin: "4px 0 0" }}>{C.groomShort} & {C.brideShort} — Guest List</h1>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="pill-btn" onClick={() => fetchAdminData(pin)} disabled={loading}>{loading ? "Syncing…" : "↻ Refresh Sheet"}</button>
            <button className="pill-btn" onClick={exportCSV}>⬇ Export CSV</button>
            <button className="pill-btn" onClick={onExit}>View Invitation</button>
          </div>
        </header>

        {/* Summary Stats */}
        <div className="stat-grid">
          <div className="stat-box card">
            <span>Total Confirmed Guests</span>
            <b className="gold-text">{stats.totalHeads}</b>
            <small>{stats.totalResponses} total responses</small>
          </div>
          <div className="stat-box card">
            <span>Groom's Side</span>
            <b style={{ color: "var(--ink)" }}>{stats.groomHeads}</b>
            <small>Confirmed heads</small>
          </div>
          <div className="stat-box card">
            <span>Bride's Side</span>
            <b style={{ color: "var(--pink2)" }}>{stats.brideHeads}</b>
            <small>Confirmed heads</small>
          </div>
          <div className="stat-box card">
            <span>Unable to Attend</span>
            <b style={{ color: "var(--soft)" }}>{stats.declinedCount}</b>
            <small>Declined responses</small>
          </div>
        </div>

        {/* Filters */}
        <div className="card" style={{ padding: "20px 24px", marginTop: 20 }}>
          <div className="filter-bar">
            <input
              type="text"
              className="inp"
              placeholder="Search name, phone, or wish…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1, minWidth: 200 }}
            />
            <select className="inp" value={sideFilter} onChange={(e) => setSideFilter(e.target.value)}>
              <option value="All">All Sides</option>
              <option value="Groom's Side">Groom's Side</option>
              <option value="Bride's Side">Bride's Side</option>
              <option value="Both">Both / Mutual</option>
            </select>
            <select className="inp" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Status</option>
              <option value="Attending">Attending</option>
              <option value="Not Attending">Not Attending</option>
            </select>
          </div>

          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Guest Name</th>
                  <th>Phone</th>
                  <th>Side</th>
                  <th>Status</th>
                  <th>Heads</th>
                  <th>Meal</th>
                  <th>Wish / Note</th>
                  <th>Time</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: "center", padding: 32, color: "var(--soft)" }}>
                      No guest records match the current filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => (
                    <tr key={r.id}>
                      <td><b>{r.name}</b></td>
                      <td>{r.phone || "—"}</td>
                      <td><span className="badge side">{r.side}</span></td>
                      <td>
                        <span className={"badge " + (r.status === "Attending" ? "ok" : "no")}>
                          {r.status}
                        </span>
                      </td>
                      <td><b>{r.guests}</b></td>
                      <td>{r.meal}</td>
                      <td style={{ maxWidth: 260, fontSize: 13, fontStyle: "italic" }}>{r.wish || "—"}</td>
                      <td style={{ fontSize: 11, color: "var(--soft)", whiteSpace: "nowrap" }}>{r.timestamp}</td>
                      <td>
                        <button className="del-btn" onClick={() => handleDelete(r.id)} title="Delete row">✕</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== MAIN INVITATION APP ==================== */
export default function App() {
  const [isAdmin, setIsAdmin] = useState(() => window.location.hash === "#admin" || window.location.search.includes("admin=true"));
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);

  // RSVP State
  const [form, setForm] = useState({
    name: "",
    phone: "",
    side: "Groom's Side",
    status: "Attending",
    guests: 2,
    meal: "Standard",
    wish: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [wishes, setWishes] = useState([]);

  useEffect(() => {
    const onHash = () => setIsAdmin(window.location.hash === "#admin");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Load approved wishes from Google Sheet
  useEffect(() => {
    if (!C.scriptUrl || C.scriptUrl.includes("COPY")) return;
    fetch(`${C.scriptUrl}?action=public`)
      .then((r) => r.json())
      .then((d) => { if (d.ok && d.wishes) setWishes(d.wishes); })
      .catch(() => {});
  }, []);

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

  const submitRSVP = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSubmitting(true);
    try {
      if (C.scriptUrl && !C.scriptUrl.includes("COPY")) {
        await fetch(C.scriptUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(form),
        });
      }
      if (form.wish.trim()) {
        setWishes((prev) => [{ id: Date.now(), name: form.name, side: form.side, wish: form.wish, date: "Just now" }, ...prev]);
      }
      setSubmitted(true);
    } catch (err) {
      alert("Could not save RSVP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isAdmin) {
    return (
      <AdminPanel
        onExit={() => {
          window.history.replaceState(null, "", window.location.pathname);
          setIsAdmin(false);
        }}
      />
    );
  }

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
            <span className="script gold-text">{C.groomShort} & {C.brideShort}</span>
          </div>
          <div className="pocket"><i className="l" /><i className="r" /><i className="b" /></div>
          <div className="flap"><i /></div>
          <div className="seal"><span className="script">D&R</span></div>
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
            {C.groomShort}<span className="amp">&</span>{C.brideShort}
          </h1>
          <p className="intro serif h-intro" style={{ "--i": 4 }}>{C.intro}</p>
        </section>

        <div className="grid">
          <Reveal>
            <section className="card">
              <Butterfly className="perch calm" p={0} style={{ "--face": "18deg" }} />
              <div className="orn"><span /><b className="gold-text">✦</b><span /></div>
              <Family role="The Groom" p={C.groom} />
              <div className="divider gold-text">&</div>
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

          {/* RSVP & GUEST WISHES SECTION */}
          <Reveal className="span2">
            <section className="card rsvpCard">
              <Butterfly className="perch calm" p={4} style={{ "--face": "-12deg" }} />
              <div className="eyebrow">Kindly Respond</div>
              <h2 className="script gold-text">RSVP & Blessings</h2>

              {submitted ? (
                <div className="rsvp-done">
                  <div style={{ fontSize: 36 }}>💌</div>
                  <h3 className="serif" style={{ fontSize: 28, margin: "6px 0" }}>Thank You, {form.name}!</h3>
                  <p style={{ color: "var(--soft)", fontSize: 14 }}>Your response has been recorded in our guest list.</p>
                  <button className="pill-btn" style={{ marginTop: 14 }} onClick={() => setSubmitted(false)}>
                    Submit Another Response
                  </button>
                </div>
              ) : (
                <form className="rsvp-form" onSubmit={submitRSVP}>
                  <div className="form-row">
                    <input
                      type="text"
                      className="inp"
                      placeholder="Your Full Name *"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                    <input
                      type="tel"
                      className="inp"
                      placeholder="WhatsApp / Phone Number"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>

                  <div className="form-row">
                    <select className="inp" value={form.side} onChange={(e) => setForm({ ...form, side: e.target.value })}>
                      <option value="Groom's Side">Groom's Side ({C.groomShort})</option>
                      <option value="Bride's Side">Bride's Side ({C.brideShort})</option>
                      <option value="Both">Friends of Both</option>
                    </select>

                    <select className="inp" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                      <option value="Attending">Joyfully Attending</option>
                      <option value="Not Attending">Regretfully Unable to Attend</option>
                    </select>
                  </div>

                  {form.status === "Attending" && (
                    <div className="form-row">
                      <select className="inp" value={form.guests} onChange={(e) => setForm({ ...form, guests: Number(e.target.value) })}>
                        <option value={1}>1 Guest</option>
                        <option value={2}>2 Guests</option>
                        <option value={3}>3 Guests</option>
                        <option value={4}>4 Guests</option>
                        <option value={5}>5 Guests</option>
                      </select>

                      <select className="inp" value={form.meal} onChange={(e) => setForm({ ...form, meal: e.target.value })}>
                        <option value="Standard">Standard Menu</option>
                        <option value="Vegetarian">Vegetarian</option>
                        <option value="Halal">Halal</option>
                      </select>
                    </div>
                  )}

                  <textarea
                    className="inp"
                    rows="3"
                    placeholder="Write a warm wish or blessing for the couple…"
                    value={form.wish}
                    onChange={(e) => setForm({ ...form, wish: e.target.value })}
                  />

                  <button type="submit" className="btn" style={{ justifyContent: "center" }} disabled={submitting}>
                    {submitting ? "Saving to Guest List…" : "✨ Confirm RSVP & Send Wish"}
                  </button>
                </form>
              )}

              {wishes.length > 0 && (
                <div className="wishes-wall">
                  <div className="eyebrow" style={{ marginBottom: 14 }}>Wishes from Loved Ones ({wishes.length})</div>
                  <div className="wishes-list">
                    {wishes.map((w) => (
                      <div key={w.id} className="wish-item">
                        <p>“{w.wish}”</p>
                        <div>
                          <b>{w.name}</b> <span>• {w.side}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </Reveal>
        </div>

        <Reveal>
          <div className="foot script gold-text">We can’t wait to celebrate with you</div>
          <div style={{ textAlign: "center", marginTop: 18 }}>
            <a href="#admin" onClick={(e) => { e.preventDefault(); window.location.hash = "admin"; setIsAdmin(true); }} className="admin-dot" title="Couple Admin Panel">
              ✦ Couple Login
            </a>
          </div>
        </Reveal>
      </main>
    </>
  );
}