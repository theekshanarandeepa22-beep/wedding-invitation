import { useState, useEffect, useMemo, useRef, Fragment } from "react";
import { CONFIG as C } from "./config.js";

const rnd = (a, b) => a + Math.random() * (b - a);
// Song lives in the /public folder. Default file name: music.mp3
// (to use another name, add  music: "/yourfile.mp3"  to config.js)
const MUSIC_SRC = C.music || "/music.mp3";
const CONFETTI_COLORS = ["#f3de9f", "#d9b45a", "#fff1bd", "#e6a9a0", "#ffffff", "#8fd3c1"];
const SECTIONS = [
  ["hero", "Home"],
  ["families", "Families"],
  ["date", "Date"],
  ["venue", "Venue"],
  ["rsvp", "RSVP"],
];

/* ---------- starry night sky (canvas) ---------- */
function Sky() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, stars = [], shoots = [];
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.width = Math.round(window.innerWidth * dpr);
      h = cv.height = Math.round(window.innerHeight * dpr);
      const n = Math.round((window.innerWidth * window.innerHeight) / 9000);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: (Math.random() * 1.2 + 0.3) * dpr,
        p: Math.random() * 6.28,
        s: Math.random() * 0.02 + 0.005,
        gold: Math.random() < 0.25,
      }));
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(s.p + t * s.s * 0.06));
        ctx.fillStyle = s.gold ? "#f3de9f" : "#ffffff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, 6.283);
        ctx.fill();
      }
      if (!reduce) {
        if (Math.random() < 0.004 && shoots.length < 2) {
          shoots.push({ x: w * 0.2 + Math.random() * w * 0.8, y: Math.random() * h * 0.4, vx: -(6 + Math.random() * 4) * dpr, vy: (3 + Math.random() * 3) * dpr, life: 1 });
        }
        for (const s of shoots) {
          ctx.globalAlpha = Math.max(0, s.life);
          ctx.strokeStyle = "#f3de9f";
          ctx.lineWidth = 1.6 * dpr;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 6, s.y - s.vy * 6);
          ctx.stroke();
          s.x += s.vx; s.y += s.vy; s.life -= 0.018;
        }
        shoots = shoots.filter((s) => s.life > 0);
      }
      ctx.globalAlpha = 1;
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    resize();
    draw(0);
    if (!reduce) raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return (
    <div className="sky" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}

/* ---------- floating sky lanterns ---------- */
function Lanterns() {
  const items = useMemo(
    () =>
      Array.from({ length: 9 }, () => ({
        left: rnd(3, 94),
        size: rnd(22, 46),
        dur: rnd(24, 40),
        delay: -rnd(0, 40),
        sway: rnd(-70, 70) + "px",
      })),
    []
  );
  return (
    <div className="lanterns" aria-hidden="true">
      {items.map((l, i) => (
        <i key={i} className="lantern" style={{ left: l.left + "%", "--s": l.size + "px", "--dur": l.dur + "s", "--del": l.delay + "s", "--sway": l.sway }} />
      ))}
    </div>
  );
}

/* ---------- gold ring cursor + soft spotlight ---------- */
function Cursor() {
  const ring = useRef(null);
  const spot = useRef(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer:fine)").matches) return;
    let x = window.innerWidth / 2, y = window.innerHeight / 2, tx = x, ty = y, raf;
    const move = (e) => {
      tx = e.clientX; ty = e.clientY;
      if (ring.current) ring.current.style.opacity = 1;
      if (spot.current) {
        spot.current.style.setProperty("--mx", tx + "px");
        spot.current.style.setProperty("--my", ty + "px");
      }
    };
    const over = (e) => {
      const hot = e.target.closest && e.target.closest("a,button,.btn,input,select,textarea,[role=button]");
      if (ring.current) ring.current.classList.toggle("hot", !!hot);
    };
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      if (ring.current) ring.current.style.transform = `translate3d(${x - 16}px,${y - 16}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", move);
    document.addEventListener("mouseover", over);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseover", over);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <>
      <div ref={spot} className="spot" aria-hidden="true" />
      <div ref={ring} className="cursor" aria-hidden="true"><i /></div>
    </>
  );
}

/* ---------- scroll progress bar ---------- */
function ScrollFx() {
  const bar = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return <div className="scrollbar" aria-hidden="true"><i ref={bar} /></div>;
}

/* ---------- side section dots ---------- */
function Dots() {
  const [act, setAct] = useState("hero");
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setAct(e.target.id); }),
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <nav className="dots" aria-label="Sections">
      {SECTIONS.map(([id, t]) => (
        <button
          key={id}
          data-t={t}
          aria-label={t}
          className={act === id ? "on" : ""}
          onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" })}
        />
      ))}
    </nav>
  );
}

/* ---------- confetti (gold dust) ---------- */
function Confetti() {
  const [on, setOn] = useState(true);
  const items = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        left: rnd(0, 100),
        size: rnd(6, 12),
        dur: rnd(2.6, 4.8),
        delay: rnd(0, 0.9),
        dx: rnd(-140, 140) + "px",
        rot: rnd(360, 1080) + "deg",
        c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: i % 3 === 0,
      })),
    []
  );
  useEffect(() => {
    const t = setTimeout(() => setOn(false), 6000);
    return () => clearTimeout(t);
  }, []);
  if (!on) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {items.map((c, i) => (
        <i
          key={i}
          style={{
            left: c.left + "%",
            width: c.size,
            height: c.round ? c.size : c.size * 0.5,
            background: c.c,
            borderRadius: c.round ? "50%" : "2px",
            animationDuration: c.dur + "s",
            animationDelay: c.delay + "s",
            "--dx": c.dx,
            "--rot": c.rot,
          }}
        />
      ))}
    </div>
  );
}

function CountUp({ to }) {
  const [v, setV] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const from = prev.current;
    const t0 = performance.now();
    let raf;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 900);
      const e = 1 - Math.pow(1 - k, 3);
      setV(Math.round(from + (to - from) * e));
      if (k < 1) raf = requestAnimationFrame(step);
      else prev.current = to;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{v}</>;
}

function Words({ text }) {
  return String(text || "")
    .split(" ")
    .map((w, i) => (
      <Fragment key={i}>
        <span className="wd" style={{ "--k": i }}>{w}</span>{" "}
      </Fragment>
    ));
}

function Reveal({ children, className = "", dir = "up" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return setSeen(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={"reveal d-" + dir + " " + className + (seen ? " in" : "")}>{children}</div>;
}

function Orn() {
  return (
    <div className="orn" aria-hidden="true">
      <span />
      <svg viewBox="0 0 24 24"><path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z" /></svg>
      <span />
    </div>
  );
}

function Head({ eyebrow, title }) {
  return (
    <div className="head">
      <div className="eyebrow">{eyebrow}</div>
      <h2 className="script gold-text">{title}</h2>
      <Orn />
    </div>
  );
}

/* ---------- countdown with progress rings ---------- */
function Ring({ value, max, label, pad }) {
  const R = 34;
  const len = 2 * Math.PI * R;
  const off = len * (1 - Math.min(1, value / max));
  const id = "g" + label;
  return (
    <div className="ring-box">
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3de9f" />
            <stop offset="1" stopColor="#c99a3b" />
          </linearGradient>
        </defs>
        <circle className="trk" cx="40" cy="40" r={R} />
        <circle className="prg" cx="40" cy="40" r={R} stroke={`url(#${id})`} strokeDasharray={len} strokeDashoffset={off} />
      </svg>
      <div className="ring-in">
        <b key={value} className="pop">{pad ? String(value).padStart(2, "0") : value}</b>
        <span>{label}</span>
      </div>
    </div>
  );
}

function Countdown({ target }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  let s = Math.max(0, Math.floor((new Date(target).getTime() - now) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60); s %= 60;
  return (
    <div className="count">
      <Ring value={d} max={365} label="Days" />
      <Ring value={h} max={24} label="Hours" pad />
      <Ring value={m} max={60} label="Mins" pad />
      <Ring value={s} max={60} label="Secs" pad />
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

function Seg({ label, options, value, onChange }) {
  return (
    <div className="seg-wrap">
      <div className="seg-label">{label}</div>
      <div className="seg" role="radiogroup" aria-label={label}>
        {options.map(([v, t]) => (
          <button type="button" key={v} role="radio" aria-checked={value === v} className={value === v ? "on" : ""} onClick={() => onChange(v)}>
            {t}
          </button>
        ))}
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
            {err && <div style={{ color: "#f19a93", fontSize: 13 }}>{err}</div>}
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

        <div className="stat-grid">
          <div className="stat-box card">
            <span>Total Confirmed Guests</span>
            <b className="gold-text"><CountUp to={stats.totalHeads} /></b>
            <small>{stats.totalResponses} total responses</small>
          </div>
          <div className="stat-box card">
            <span>Groom's Side</span>
            <b style={{ color: "var(--ink)" }}><CountUp to={stats.groomHeads} /></b>
            <small>Confirmed heads</small>
          </div>
          <div className="stat-box card">
            <span>Bride's Side</span>
            <b style={{ color: "var(--pink2)" }}><CountUp to={stats.brideHeads} /></b>
            <small>Confirmed heads</small>
          </div>
          <div className="stat-box card">
            <span>Unable to Attend</span>
            <b style={{ color: "var(--soft)" }}><CountUp to={stats.declinedCount} /></b>
            <small>Declined responses</small>
          </div>
        </div>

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
                  filtered.map((r, idx) => (
                    <tr key={r.id} style={{ "--r": idx }}>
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
  const wantMusic = useRef(true); // false once the guest pauses on purpose
  const [playing, setPlaying] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const burst = useMemo(() => Array.from({ length: 24 }, (_, i) => ({ a: i * 15, d: rnd(90, 220) })), []);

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

  // ripple on buttons
  useEffect(() => {
    const click = (e) => {
      const b = e.target.closest && e.target.closest(".btn,.pill-btn");
      if (!b) return;
      const r = b.getBoundingClientRect();
      const d = Math.max(r.width, r.height);
      const x = e.detail ? e.clientX - r.left : r.width / 2;
      const y = e.detail ? e.clientY - r.top : r.height / 2;
      const s = document.createElement("span");
      s.className = "ripple";
      s.style.width = s.style.height = d + "px";
      s.style.left = x - d / 2 + "px";
      s.style.top = y - d / 2 + "px";
      b.appendChild(s);
      setTimeout(() => s.remove(), 700);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);

  // light that follows the mouse inside panels
  useEffect(() => {
    if (!window.matchMedia("(pointer:fine)").matches) return;
    const move = (e) => {
      const p = e.target.closest && e.target.closest(".panel");
      if (!p) return;
      const r = p.getBoundingClientRect();
      p.style.setProperty("--px", e.clientX - r.left + "px");
      p.style.setProperty("--py", e.clientY - r.top + "px");
    };
    document.addEventListener("mousemove", move);
    return () => document.removeEventListener("mousemove", move);
  }, []);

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
    a.loop = true;
    a.volume = 0;
    a.play().then(() => {
      setPlaying(true);
      let v = 0;
      const t = setInterval(() => { v = Math.min(0.6, v + 0.04); a.volume = v; if (v >= 0.6) clearInterval(t); }, 150);
    }).catch(() => {
      // browser blocked it or file not ready: the retry effect below tries again on the next touch/click
    });
  };

  const toggleMusic = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      wantMusic.current = true;
      a.volume = 0.6;
      a.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      wantMusic.current = false;
      a.pause();
      setPlaying(false);
    }
  };

  // If autoplay was blocked, start the song on the guest's next touch/click anywhere
  useEffect(() => {
    if (!open || playing) return;
    const retry = (e) => {
      if (!wantMusic.current) return;
      if (e.target.closest && e.target.closest(".music")) return;
      const a = audio.current;
      if (a && a.paused) startMusic();
    };
    window.addEventListener("pointerdown", retry);
    window.addEventListener("keydown", retry);
    return () => {
      window.removeEventListener("pointerdown", retry);
      window.removeEventListener("keydown", retry);
    };
  }, [open, playing]);

  // Pause when the tab/app goes to the background, resume when it comes back
  useEffect(() => {
    if (!open) return;
    const vis = () => {
      const a = audio.current;
      if (!a) return;
      if (document.hidden) {
        if (!a.paused) { a.pause(); setPlaying(false); }
      } else if (wantMusic.current) {
        a.play().then(() => setPlaying(true)).catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [open]);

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
      if (form.status === "Attending") setBurstKey((k) => k + 1);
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

  const setF = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const mono = (C.groomShort || "").charAt(0) + "&" + (C.brideShort || "").charAt(0);
  const marquee = wishes.length >= 4;

  return (
    <>
      <Sky />
      <Lanterns />
      {open && <Cursor />}
      {gone && <ScrollFx />}
      {gone && <Dots />}
      {burstKey > 0 && <Confetti key={burstKey} />}
      <audio ref={audio} src={MUSIC_SRC} loop preload="auto" playsInline />
      {open && (
        <button className={"music" + (playing ? " on" : "")} onClick={toggleMusic} aria-label={playing ? "Mute music" : "Play music"}>
          <span className="vinyl"><i>♪</i></span>
        </button>
      )}

      {/* ---------- royal gate intro ---------- */}
      <div className={"gate" + (open ? " open" : "") + (gone ? " gone" : "")} onClick={tap} role="button" aria-label="Open the invitation">
        <div className="door l"><div className="arch" /></div>
        <div className="door r"><div className="arch" /></div>
        <div className="gate-title">
          <small className="eyebrow">Wedding Invitation</small>
          <span className="script gold-text">{C.groomShort} & {C.brideShort}</span>
        </div>
        <div className="medal"><span className="script">{mono}</span></div>
        {open && (
          <div className="burst" aria-hidden="true">
            {burst.map((b, i) => (
              <i key={i} style={{ "--a": b.a + "deg", "--d": b.d + "px" }} />
            ))}
          </div>
        )}
        <div className="gate-hint">{open ? "Welcome" : "Tap to enter"}</div>
      </div>

      <main className={"inv" + (gone ? " show" : "")}>
        <section id="hero" className="hero">
          {[1, 2, 3, 4, 5, 6].map((n) => <span key={n} className={"tw t" + n}>✦</span>)}
          <div className="eyebrow h-eyebrow" style={{ "--i": 0 }}>You Are Invited to Celebrate</div>
          <div className="photo-wrap" style={{ "--i": 1 }}>
            <div className="ring" />
            <div className="photo"><img src={C.photo} alt={C.groomShort + " and " + C.brideShort} /></div>
          </div>
          <h1 className="names script gold-text" style={{ "--i": 2 }}>
            {C.groomShort}<span className="amp">&</span>{C.brideShort}
          </h1>
          <p className="intro serif" style={{ "--i": 3 }}><Words text={C.intro} /></p>
          <div className="hero-date" style={{ "--i": 4 }}>
            <span />
            {C.weekday} · {C.month} {C.day}, {C.year}
            <span />
          </div>
          <div className="cue" style={{ "--i": 5 }} aria-hidden="true" />
        </section>

        <div className="stack">
          <Reveal>
            <section id="families" className="panel">
              <Head eyebrow="With the blessings of" title="Our Families" />
              <div className="fam-grid">
                <Family role="The Groom" p={C.groom} />
                <div className="fam-amp" aria-hidden="true">
                  <i />
                  <span className="script gold-text">&</span>
                  <i />
                </div>
                <Family role="The Bride" p={C.bride} />
              </div>
            </section>
          </Reveal>

          <Reveal dir="zoom">
            <section id="date" className="panel">
              <Head eyebrow={C.weekday} title="Save the Date" />
              <div className="bigdate">
                <span className="side-txt">{C.month}</span>
                <i />
                <b className="gold-text">{C.day}</b>
                <i />
                <span className="side-txt">{C.year}</span>
              </div>
              <div className="time">✦ {C.timeText} ✦</div>
              <Countdown target={C.dateISO} />
            </section>
          </Reveal>

          <Reveal dir="left">
            <section id="venue" className="panel venue-wrap">
              <div className="radar" aria-hidden="true">
                <i /><i /><i />
                <svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" /></svg>
              </div>
              <div className="venue-info">
                <div className="eyebrow">Celebrating at</div>
                <h2 className="script gold-text">Wedding Venue</h2>
                <div className="venue serif">{C.venue}</div>
                <a className="btn" href={C.mapUrl} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" /></svg>
                  View on Google Maps
                </a>
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section id="rsvp" className="panel">
              <Head eyebrow="Kindly Respond" title="RSVP & Blessings" />

              {submitted ? (
                <div className="rsvp-done">
                  <div style={{ fontSize: 40 }}>💌</div>
                  <h3 className="serif" style={{ fontSize: 30, margin: "6px 0" }}>Thank You, {form.name}!</h3>
                  <p style={{ color: "var(--soft)", fontSize: 14 }}>Your response has been recorded in our guest list.</p>
                  <button className="pill-btn" style={{ marginTop: 14 }} onClick={() => setSubmitted(false)}>
                    Submit Another Response
                  </button>
                </div>
              ) : (
                <form className="rsvp-form" onSubmit={submitRSVP}>
                  <div className="form-row">
                    <div className="fld">
                      <input type="text" className="inp" placeholder=" " value={form.name} onChange={(e) => setF("name")(e.target.value)} required />
                      <label>Your Full Name *</label>
                    </div>
                    <div className="fld">
                      <input type="tel" className="inp" placeholder=" " value={form.phone} onChange={(e) => setF("phone")(e.target.value)} />
                      <label>WhatsApp / Phone Number</label>
                    </div>
                  </div>

                  <Seg
                    label="I'm a guest of"
                    value={form.side}
                    onChange={setF("side")}
                    options={[["Groom's Side", C.groomShort], ["Bride's Side", C.brideShort], ["Both", "Friends of Both"]]}
                  />

                  <Seg
                    label="Will you join us?"
                    value={form.status}
                    onChange={setF("status")}
                    options={[["Attending", "Joyfully Attending"], ["Not Attending", "Regretfully Unable"]]}
                  />

                  {form.status === "Attending" && (
                    <div className="form-row">
                      <div className="seg-wrap">
                        <div className="seg-label">Guests</div>
                        <div className="step">
                          <button type="button" aria-label="Fewer guests" onClick={() => setF("guests")(Math.max(1, form.guests - 1))}>−</button>
                          <b>{form.guests}</b>
                          <button type="button" aria-label="More guests" onClick={() => setF("guests")(Math.min(5, form.guests + 1))}>+</button>
                        </div>
                      </div>
                      <Seg
                        label="Meal"
                        value={form.meal}
                        onChange={setF("meal")}
                        options={[["Standard", "Standard"], ["Vegetarian", "Vegetarian"], ["Halal", "Halal"]]}
                      />
                    </div>
                  )}

                  <div className="fld">
                    <textarea className="inp" rows="3" placeholder=" " value={form.wish} onChange={(e) => setF("wish")(e.target.value)} />
                    <label>Write a warm wish or blessing for the couple…</label>
                  </div>

                  <button type="submit" className="btn" style={{ justifyContent: "center" }} disabled={submitting}>
                    {submitting ? "Saving to Guest List…" : "Confirm RSVP & Send Wish"}
                  </button>
                </form>
              )}

              {wishes.length > 0 && (
                <div className="wishes-wall">
                  <div className="eyebrow" style={{ marginBottom: 16 }}>Wishes from Loved Ones ({wishes.length})</div>
                  <div className={"marquee" + (marquee ? " run" : "")}>
                    <div className="track" style={{ "--t": Math.max(30, wishes.length * 7) + "s" }}>
                      {(marquee ? [...wishes, ...wishes] : wishes).map((w, i) => (
                        <div key={w.id + "-" + i} className="wish-item">
                          <p>“{w.wish}”</p>
                          <div>
                            <b>{w.name}</b> <span>• {w.side}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          </Reveal>
        </div>

        <Reveal>
          <div className="foot-line" aria-hidden="true" />
          <div className="foot script gold-text">We can’t wait to celebrate with you</div>
          <div className="heart-beat" aria-hidden="true">♥</div>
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
