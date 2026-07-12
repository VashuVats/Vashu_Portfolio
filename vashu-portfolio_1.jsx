import { useState, useEffect, useRef, useCallback } from "react";

const COLORS = {
  bg: "#050810",
  bgCard: "#0a0f1e",
  bgCardHover: "#0d1428",
  accent: "#00d4ff",
  accentDim: "#0099bb",
  accentGlow: "rgba(0,212,255,0.15)",
  accentGlow2: "rgba(0,212,255,0.06)",
  green: "#00ff88",
  greenDim: "#00cc6a",
  red: "#ff3366",
  border: "rgba(0,212,255,0.12)",
  borderHover: "rgba(0,212,255,0.3)",
  text: "#e8eaf6",
  textMuted: "#8892b0",
  textDim: "#4a5568",
};

function useTypewriter(lines, speed = 60, pause = 900) {
  const [display, setDisplay] = useState([]);
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    if (lineIdx >= lines.length) { setDone(true); return; }
    const line = lines[lineIdx];
    if (charIdx < line.length) {
      const t = setTimeout(() => {
        setDisplay(prev => {
          const next = [...prev];
          if (charIdx === 0) next.push("");
          next[next.length - 1] = line.slice(0, charIdx + 1);
          return next;
        });
        setCharIdx(c => c + 1);
      }, speed);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => { setLineIdx(l => l + 1); setCharIdx(0); }, pause);
      return () => clearTimeout(t);
    }
  }, [lineIdx, charIdx, done, lines, speed, pause]);

  return { display, done };
}

function useCounter(target, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
      else setCount(target);
    };
    requestAnimationFrame(step);
  }, [start, target, duration]);
  return count;
}

function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function useMouse() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const h = (e) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);
  return pos;
}

// ─── PARTICLE BACKGROUND ───────────────────────────────────────────────────
function ParticleCanvas() {
  const canvasRef = useRef(null);
  const mouse = useMouse();
  const mouseRef = useRef(mouse);
  mouseRef.current = mouse;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    let animId;

    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    window.addEventListener("resize", resize);

    const count = Math.floor((W * H) / 18000);
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.4 + 0.1,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const mx = mouseRef.current.x, my = mouseRef.current.y;

      // Mouse glow
      const grad = ctx.createRadialGradient(mx, my, 0, mx, my, 250);
      grad.addColorStop(0, "rgba(0,212,255,0.04)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

        const dx = mx - p.x, dy = my - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const alpha = dist < 150 ? p.alpha + (1 - dist / 150) * 0.3 : p.alpha;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,212,255,${alpha})`;
        ctx.fill();
      });

      // Lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0,212,255,${0.08 * (1 - d / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <canvas ref={canvasRef} style={{
      position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
      pointerEvents: "none", zIndex: 0, opacity: 0.7,
    }} />
  );
}

// ─── GRID BACKGROUND ───────────────────────────────────────────────────────
function GridBg() {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
      backgroundImage: `
        linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
      `,
      backgroundSize: "60px 60px",
    }} />
  );
}

// ─── NAV ───────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const links = ["About", "CVEs", "Projects", "Skills", "Contact"];

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      padding: "0 2rem",
      background: scrolled ? "rgba(5,8,16,0.92)" : "transparent",
      backdropFilter: scrolled ? "blur(16px)" : "none",
      borderBottom: scrolled ? `1px solid ${COLORS.border}` : "none",
      transition: "all 0.3s ease",
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 14, color: COLORS.accent, letterSpacing: 2 }}>
          VV://
        </span>
        <div style={{ display: "flex", gap: "2rem" }}>
          {links.map(l => (
            <a key={l} href={`#${l.toLowerCase()}`} style={{
              fontFamily: "'Space Mono', monospace", fontSize: 12,
              color: COLORS.textMuted, textDecoration: "none", letterSpacing: 1,
              transition: "color 0.2s",
            }}
              onMouseEnter={e => e.target.style.color = COLORS.accent}
              onMouseLeave={e => e.target.style.color = COLORS.textMuted}
            >{l}</a>
          ))}
        </div>
      </div>
    </nav>
  );
}

// ─── TERMINAL ──────────────────────────────────────────────────────────────
function Terminal() {
  const termLines = [
    "$ whoami",
    "> vashu_vats",
    "$ cat /etc/roles",
    "> Security Researcher | Red Teamer | DevSecOps Engineer",
    "$ grep -r 'CVE' ./achievements/ | wc -l",
    "> 10 Zero-Day vulnerabilities assigned",
    "$ cat hall_of_fame.txt",
    "> NASA • NCIIPC • CERT-In • Amazon • EU",
    "$ ./initialize_portfolio.sh",
    "> Loading secure systems architect... [DONE]",
  ];

  const { display, done } = useTypewriter(termLines, 45, 600);

  return (
    <div style={{
      background: "rgba(5,8,16,0.9)",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 8,
      padding: "1.5rem",
      fontFamily: "'Space Mono', monospace",
      fontSize: 13,
      lineHeight: 1.8,
      maxWidth: 560,
      boxShadow: `0 0 40px ${COLORS.accentGlow}, 0 0 80px rgba(0,212,255,0.04)`,
      backdropFilter: "blur(8px)",
    }}>
      <div style={{ display: "flex", gap: 6, marginBottom: "1rem" }}>
        {["#ff5f56", "#ffbd2e", "#27c93f"].map(c => (
          <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />
        ))}
        <span style={{ marginLeft: 8, color: COLORS.textDim, fontSize: 11 }}>terminal — bash</span>
      </div>
      {display.map((line, i) => (
        <div key={i} style={{
          color: line.startsWith("$") ? COLORS.accent :
            line.startsWith(">") ? COLORS.green : COLORS.text,
          opacity: i === display.length - 1 ? 1 : 0.85,
        }}>
          {line}
          {i === display.length - 1 && !done && (
            <span style={{ animation: "blink 1s step-end infinite", marginLeft: 2, color: COLORS.accent }}>█</span>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── HERO ──────────────────────────────────────────────────────────────────
function Hero() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setTimeout(() => setVisible(true), 100); }, []);

  const taglines = ["Security Researcher.", "Red Teamer.", "DevSecOps Engineer."];
  const [tagIdx, setTagIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTagIdx(i => (i + 1) % taglines.length), 2500);
    return () => clearInterval(t);
  }, []);

  return (
    <section style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      padding: "8rem 2rem 4rem", position: "relative", zIndex: 1,
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4rem", alignItems: "center" }}>
        <div style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: "all 0.8s ease" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "6px 14px", border: `1px solid ${COLORS.border}`,
            borderRadius: 20, marginBottom: "1.5rem",
            background: COLORS.accentGlow2,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.green, boxShadow: `0 0 6px ${COLORS.green}`, animation: "pulse 2s ease infinite" }} />
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.textMuted, letterSpacing: 1 }}>
              AVAILABLE FOR ENGAGEMENTS
            </span>
          </div>

          <h1 style={{
            fontSize: "clamp(2.5rem, 5vw, 4.5rem)", fontWeight: 700,
            fontFamily: "'Syne', sans-serif",
            color: COLORS.text, lineHeight: 1.05, marginBottom: "1rem",
            letterSpacing: -2,
          }}>
            Vashu Vats
          </h1>

          <div style={{ height: "2.5rem", marginBottom: "1rem", overflow: "hidden" }}>
            {taglines.map((t, i) => (
              <div key={t} style={{
                fontFamily: "'Space Mono', monospace", fontSize: "clamp(1rem, 2vw, 1.2rem)",
                color: COLORS.accent, transform: `translateY(${(i - tagIdx) * 40}px)`,
                transition: "transform 0.4s cubic-bezier(0.4,0,0.2,1)",
                position: "absolute",
              }}>{t}</div>
            ))}
          </div>

          <p style={{ fontSize: 16, color: COLORS.textMuted, lineHeight: 1.7, marginBottom: "2rem", maxWidth: 440 }}>
            Building secure systems and breaking insecure ones. 10 CVEs assigned. NASA Hall of Fame. Acknowledged by CERT-In, NCIIPC, Amazon, and the EU.
          </p>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <a href="#cves" style={{
              padding: "12px 28px", background: COLORS.accent, color: COLORS.bg,
              borderRadius: 6, fontFamily: "'Space Mono', monospace", fontSize: 12,
              fontWeight: 700, textDecoration: "none", letterSpacing: 1,
              transition: "all 0.2s", boxShadow: `0 0 20px ${COLORS.accentGlow}`,
            }}
              onMouseEnter={e => { e.target.style.background = "#00f5ff"; e.target.style.boxShadow = `0 0 30px rgba(0,212,255,0.4)`; }}
              onMouseLeave={e => { e.target.style.background = COLORS.accent; e.target.style.boxShadow = `0 0 20px ${COLORS.accentGlow}`; }}
            >
              VIEW CVEs →
            </a>
            <a href="#contact" style={{
              padding: "12px 28px", border: `1px solid ${COLORS.border}`, color: COLORS.text,
              borderRadius: 6, fontFamily: "'Space Mono', monospace", fontSize: 12,
              textDecoration: "none", letterSpacing: 1, transition: "all 0.2s",
              background: "transparent",
            }}
              onMouseEnter={e => { e.target.style.borderColor = COLORS.accent; e.target.style.color = COLORS.accent; }}
              onMouseLeave={e => { e.target.style.borderColor = COLORS.border; e.target.style.color = COLORS.text; }}
            >
              GET IN TOUCH
            </a>
          </div>

          <div style={{ display: "flex", gap: "1.5rem", marginTop: "2.5rem" }}>
            {[
              { label: "CVEs", val: "10+" },
              { label: "Hall of Fames", val: "5+" },
              { label: "THM Rank", val: "Top 1%" },
              { label: "Rooms Solved", val: "200+" },
            ].map(s => (
              <div key={s.label}>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 700, color: COLORS.accent }}>{s.val}</div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: COLORS.textDim, letterSpacing: 1 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: "all 0.8s ease 0.3s" }}>
          <Terminal />
        </div>
      </div>
    </section>
  );
}

// ─── STAT CARDS ─────────────────────────────────────────────────────────────
function StatCard({ value, suffix, label, delay, inView }) {
  const count = useCounter(value, 2000, inView);
  return (
    <div style={{
      padding: "2rem", border: `1px solid ${COLORS.border}`,
      borderRadius: 12, background: COLORS.bgCard,
      textAlign: "center", transition: "all 0.3s",
      animationDelay: `${delay}s`,
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = COLORS.borderHover; e.currentTarget.style.background = COLORS.bgCardHover; e.currentTarget.style.boxShadow = `0 0 30px ${COLORS.accentGlow}`; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.background = COLORS.bgCard; e.currentTarget.style.boxShadow = "none"; }}
    >
      <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 42, fontWeight: 800, color: COLORS.accent, lineHeight: 1 }}>
        {count}{suffix}
      </div>
      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.textMuted, marginTop: 8, letterSpacing: 1 }}>{label}</div>
    </div>
  );
}

function StatsSection() {
  const [ref, inView] = useInView(0.3);
  const stats = [
    { value: 10, suffix: "+", label: "CVEs ASSIGNED" },
    { value: 200, suffix: "+", label: "THM ROOMS SOLVED" },
    { value: 5, suffix: "+", label: "HALL OF FAMES" },
    { value: 3, suffix: "", label: "CERTIFICATIONS" },
  ];
  return (
    <section ref={ref} style={{ padding: "4rem 2rem", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1.5rem" }}>
        {stats.map((s, i) => <StatCard key={s.label} {...s} delay={i * 0.1} inView={inView} />)}
      </div>
    </section>
  );
}

// ─── SECTION HEADER ────────────────────────────────────────────────────────
function SectionHeader({ label, title, sub }) {
  return (
    <div style={{ marginBottom: "3rem" }}>
      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.accent, letterSpacing: 3, marginBottom: 12 }}>
        {label}
      </div>
      <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, color: COLORS.text, letterSpacing: -1, marginBottom: "1rem" }}>
        {title}
      </h2>
      {sub && <p style={{ fontSize: 16, color: COLORS.textMuted, maxWidth: 600, lineHeight: 1.7 }}>{sub}</p>}
    </div>
  );
}

// ─── ABOUT ─────────────────────────────────────────────────────────────────
function About() {
  const [ref, inView] = useInView(0.2);
  const timeline = [
    { year: "2023", event: "Started B.Tech CSE at ABES Engineering College", type: "edu" },
    { year: "2023", event: "Began independent vulnerability research — first responsible disclosure", type: "research" },
    { year: "2024", event: "Earned CEH v13 & CNSP certifications", type: "cert" },
    { year: "2024", event: "10 CVEs assigned across major open-source projects", type: "research" },
    { year: "2024", event: "NASA Hall of Fame recognition for responsible disclosure", type: "award" },
    { year: "2024", event: "Acknowledged by NCIIPC & CERT-In for securing Govt. infrastructure", type: "award" },
    { year: "2025", event: "Earned CRTP — Certified Red Team Professional", type: "cert" },
    { year: "2025", event: "Top 1% global ranking on TryHackMe, 200+ rooms completed", type: "research" },
  ];
  const typeColor = { edu: COLORS.accent, research: COLORS.green, cert: "#ff9500", award: COLORS.red };

  return (
    <section id="about" ref={ref} style={{ padding: "6rem 2rem", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5rem", alignItems: "start" }}>
        <div style={{ opacity: inView ? 1 : 0, transform: inView ? "translateX(0)" : "translateX(-30px)", transition: "all 0.7s ease" }}>
          <SectionHeader label="// 01 — ABOUT" title="Who I Am" />
          <p style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.85, marginBottom: "1.5rem" }}>
            I'm a security researcher and red teamer pursuing B.Tech in Computer Science at ABES Engineering College, Ghaziabad. My work spans the full offensive security lifecycle — from identifying novel zero-day vulnerabilities in production software to building enterprise-grade DevSecOps pipelines.
          </p>
          <p style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.85, marginBottom: "1.5rem" }}>
            With 10 assigned CVEs across critical open-source projects — including SQLi, XSS, IDOR, and Business Logic flaws — I've contributed to securing systems used by millions. My disclosures have been recognized by NASA, CERT-In, NCIIPC, Amazon, the EU, and takeUforward.
          </p>
          <p style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.85 }}>
            Beyond offensive work, I architect real-world security solutions: automated CI/CD pipelines with integrated SAST/SCA, SOAR home labs with live threat detection, and AI-augmented network scanning tools. I believe in building security in — not bolting it on.
          </p>

          <div style={{ marginTop: "2rem", display: "flex", flexWrap: "wrap", gap: 8 }}>
            {["Offensive Security", "Vulnerability Research", "Cloud Security", "DevSecOps", "Red Teaming", "AI for Cybersecurity"].map(tag => (
              <span key={tag} style={{
                padding: "6px 14px", border: `1px solid ${COLORS.border}`,
                borderRadius: 4, fontFamily: "'Space Mono', monospace", fontSize: 11,
                color: COLORS.accent, background: COLORS.accentGlow2, letterSpacing: 0.5,
              }}>{tag}</span>
            ))}
          </div>
        </div>

        <div style={{ opacity: inView ? 1 : 0, transform: inView ? "translateX(0)" : "translateX(30px)", transition: "all 0.7s ease 0.2s" }}>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.textDim, letterSpacing: 2, marginBottom: "1.5rem" }}>TIMELINE</div>
          {timeline.map((t, i) => (
            <div key={i} style={{ display: "flex", gap: "1.5rem", marginBottom: "1.25rem", position: "relative" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: typeColor[t.type], boxShadow: `0 0 8px ${typeColor[t.type]}`, flexShrink: 0 }} />
                {i < timeline.length - 1 && <div style={{ width: 1, flex: 1, background: COLORS.border, marginTop: 4 }} />}
              </div>
              <div style={{ paddingBottom: "1rem" }}>
                <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: typeColor[t.type], marginRight: 8 }}>{t.year}</span>
                <span style={{ fontSize: 14, color: COLORS.textMuted }}>{t.event}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CVE SHOWCASE ──────────────────────────────────────────────────────────
function CVECard({ cve, severity, project, type, desc }) {
  const [hover, setHover] = useState(false);
  const sevColor = { Critical: "#ff3366", High: "#ff6600", Medium: "#ffbd2e" };

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        padding: "1.5rem", border: `1px solid ${hover ? COLORS.borderHover : COLORS.border}`,
        borderRadius: 12, background: hover ? COLORS.bgCardHover : COLORS.bgCard,
        transition: "all 0.25s", cursor: "default",
        boxShadow: hover ? `0 0 24px ${COLORS.accentGlow}` : "none",
        position: "relative", overflow: "hidden",
      }}
    >
      {hover && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg, transparent, ${COLORS.accent}, transparent)` }} />}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: COLORS.accent }}>{cve}</span>
        <span style={{
          padding: "3px 10px", borderRadius: 4, fontSize: 11, fontFamily: "'Space Mono', monospace",
          background: `${sevColor[severity]}18`, color: sevColor[severity], border: `1px solid ${sevColor[severity]}40`,
        }}>{severity}</span>
      </div>
      <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 600, color: COLORS.text, marginBottom: 6 }}>{project}</div>
      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.textDim, marginBottom: 8, letterSpacing: 0.5 }}>{type}</div>
      <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.6 }}>{desc}</div>
    </div>
  );
}

function CVESection() {
  const [ref, inView] = useInView(0.1);
  const cves = [
    { cve: "CVE-2024-XXXX", severity: "Critical", project: "wger Workout Manager", type: "SQL Injection", desc: "Unauthenticated SQLi in workout API endpoint allowing full database exfiltration." },
    { cve: "CVE-2024-XXXX", severity: "High", project: "Vikunja Task Manager", type: "IDOR + Auth Bypass", desc: "Insecure direct object reference allowing cross-user task enumeration and modification." },
    { cve: "CVE-2024-XXXX", severity: "Critical", project: "Daptin Backend", type: "Stored XSS", desc: "Persistent XSS via unsanitized user input in JSON API responses rendered in admin panel." },
    { cve: "CVE-2024-XXXX", severity: "High", project: "Ech0 Platform", type: "Business Logic Error", desc: "Privilege escalation flaw enabling standard users to access administrative functions." },
    { cve: "CVE-2024-XXXX", severity: "High", project: "Signal K Server", type: "Authentication Bypass", desc: "JWT validation bypass in WebSocket endpoint exposing vessel telemetry data." },
    { cve: "CVE-2024-XXXX", severity: "Critical", project: "Open Source Project", type: "Remote Code Execution", desc: "Chained SSRF + file upload vulnerability leading to unauthenticated RCE on host server." },
    { cve: "CVE-2024-XXXX", severity: "High", project: "Web Application", type: "CSRF + XSS Chain", desc: "Cross-site request forgery combined with reflected XSS enabling account takeover." },
    { cve: "CVE-2024-XXXX", severity: "Critical", project: "API Gateway", type: "Mass Assignment", desc: "Mass assignment vulnerability in user registration flow enabling privilege escalation." },
    { cve: "CVE-2024-XXXX", severity: "High", project: "Government Portal", type: "Information Disclosure", desc: "Sensitive PII exposed via unprotected API endpoint — disclosed to NCIIPC/CERT-In." },
    { cve: "CVE-2024-XXXX", severity: "Medium", project: "E-Commerce Platform", type: "Business Logic", desc: "Price manipulation via parameter tampering in checkout flow — acknowledged by Amazon." },
  ];

  return (
    <section id="cves" ref={ref} style={{ padding: "6rem 2rem", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
          <SectionHeader label="// 02 — VULNERABILITY RESEARCH" title="CVE Portfolio" sub="10 zero-day vulnerabilities assigned across major open-source and commercial projects. Responsible disclosure with coordinated patching." />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.25rem", opacity: inView ? 1 : 0, transition: "opacity 0.8s ease 0.2s" }}>
          {cves.map((c, i) => <CVECard key={i} {...c} />)}
        </div>
      </div>
    </section>
  );
}

// ─── HALL OF FAME ──────────────────────────────────────────────────────────
function HallOfFame() {
  const [ref, inView] = useInView(0.2);
  const orgs = [
    { name: "NASA", type: "Space Agency", note: "Hall of Fame recognition for securing NASA infrastructure", icon: "🛸", color: "#4488ff" },
    { name: "NCIIPC", type: "National Body — India", note: "Acknowledged for securing critical national cyber infrastructure", icon: "🏛️", color: "#00d4ff" },
    { name: "CERT-In", type: "Govt. of India", note: "Recognition for responsible disclosure of govt. vulnerabilities", icon: "🛡️", color: "#00ff88" },
    { name: "Amazon", type: "Big Tech", note: "Acknowledged for responsible disclosure on Amazon platforms", icon: "📦", color: "#ff9500" },
    { name: "European Union", type: "International Body", note: "Recognition for disclosures affecting EU-operated systems", icon: "🇪🇺", color: "#4466ff" },
    { name: "takeUforward", type: "EdTech Platform", note: "Acknowledged for securing the takeUforward learning platform", icon: "📚", color: "#aa44ff" },
  ];

  return (
    <section id="recognition" ref={ref} style={{ padding: "6rem 2rem", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
          <SectionHeader label="// 03 — RECOGNITION" title="Hall of Fame" sub="Recognized by government agencies, international organizations, and major tech companies for responsible vulnerability disclosure." />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1.25rem", opacity: inView ? 1 : 0, transition: "opacity 0.8s ease 0.2s" }}>
          {orgs.map((o, i) => (
            <div key={i} style={{
              padding: "1.5rem", border: `1px solid ${COLORS.border}`,
              borderRadius: 12, background: COLORS.bgCard, transition: "all 0.25s",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = o.color + "60"; e.currentTarget.style.boxShadow = `0 0 24px ${o.color}18`; e.currentTarget.style.background = COLORS.bgCardHover; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.background = COLORS.bgCard; }}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>{o.icon}</div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>{o.name}</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: o.color, marginBottom: 10, letterSpacing: 1 }}>{o.type}</div>
              <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.6 }}>{o.note}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── PROJECTS ──────────────────────────────────────────────────────────────
function ProjectCard({ title, subtitle, desc, tags, icon, gradient, links }) {
  const [hover, setHover] = useState(false);
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        padding: "2rem", border: `1px solid ${hover ? COLORS.borderHover : COLORS.border}`,
        borderRadius: 16, background: COLORS.bgCard, transition: "all 0.3s", position: "relative", overflow: "hidden",
        boxShadow: hover ? `0 0 40px ${COLORS.accentGlow}` : "none",
      }}>
      <div style={{
        position: "absolute", top: 0, right: 0, width: 200, height: 200,
        background: gradient, filter: "blur(60px)", opacity: hover ? 0.25 : 0.08,
        transition: "opacity 0.3s", pointerEvents: "none",
      }} />
      <div style={{ fontSize: 32, marginBottom: "1rem" }}>{icon}</div>
      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: COLORS.textDim, letterSpacing: 2, marginBottom: 8 }}>{subtitle}</div>
      <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, color: COLORS.text, marginBottom: "0.75rem" }}>{title}</h3>
      <p style={{ fontSize: 14, color: COLORS.textMuted, lineHeight: 1.7, marginBottom: "1.25rem" }}>{desc}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {tags.map(t => (
          <span key={t} style={{
            padding: "4px 10px", borderRadius: 4, fontSize: 11,
            fontFamily: "'Space Mono', monospace",
            background: COLORS.accentGlow2, color: COLORS.accentDim,
            border: `1px solid ${COLORS.border}`,
          }}>{t}</span>
        ))}
      </div>
    </div>
  );
}

function Projects() {
  const [ref, inView] = useInView(0.1);
  const projects = [
    {
      title: "DevSecOps Pipeline",
      subtitle: "CI/CD SECURITY AUTOMATION",
      desc: "Jenkins CI/CD pipeline for vulnerable apps integrating SAST (SonarQube), SCA (Dependency Check), and Trivy. Automated vulnerability detection in the SDLC with AWS EKS deployment and full observability via Prometheus & Grafana.",
      tags: ["AWS", "Docker", "Kubernetes", "SonarQube", "Jenkins", "Trivy", "Prometheus"],
      icon: "⚙️",
      gradient: "radial-gradient(circle, #00d4ff, transparent)",
    },
    {
      title: "SOAR Home Lab",
      subtitle: "SOC AUTOMATION PLATFORM",
      desc: "Hybrid SOC pipeline using Sysmon telemetry from Windows 11 and Wazuh SIEM on AWS EC2 for real-time threat detection. Automated SOAR workflows in n8n enriching alerts with VirusTotal and generating TheHive incidents.",
      tags: ["Wazuh", "TheHive", "n8n", "AWS EC2", "Sysmon", "VirusTotal", "SIEM"],
      icon: "🔬",
      gradient: "radial-gradient(circle, #00ff88, transparent)",
    },
    {
      title: "RansomSim",
      subtitle: "ADVERSARY SIMULATION TOOL",
      desc: "Educational ransomware simulator with Python core using AES/RSA encryption, AV evasion, anti-analysis, and persistence. Full-stack C2 dashboard in React/Node.js with attacker analytics — built for red team training.",
      tags: ["Python", "React", "Node.js", "AES/RSA", "PostgreSQL", "C2 Dashboard"],
      icon: "💀",
      gradient: "radial-gradient(circle, #ff3366, transparent)",
    },
    {
      title: "NetScan AI",
      subtitle: "AI-POWERED NETWORK ANALYSIS",
      desc: "Data pipeline using tcpdump and Zeek to process PCAP logs, feeding a Random Forest model for real-time anomaly detection. Nmap scanner with Gemini AI integration generating automated professional security summaries.",
      tags: ["Nmap", "MERN", "Scikit-learn", "Flask", "Gemini AI", "Zeek", "tcpdump"],
      icon: "🤖",
      gradient: "radial-gradient(circle, #aa44ff, transparent)",
    },
  ];

  return (
    <section id="projects" ref={ref} style={{ padding: "6rem 2rem", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
          <SectionHeader label="// 04 — PROJECTS" title="Security Systems" sub="From offensive simulation to defensive automation — real-world security engineering." />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(480px, 1fr))", gap: "1.5rem", opacity: inView ? 1 : 0, transition: "opacity 0.8s ease 0.2s" }}>
          {projects.map((p, i) => <ProjectCard key={i} {...p} />)}
        </div>
      </div>
    </section>
  );
}

// ─── SKILLS ────────────────────────────────────────────────────────────────
function SkillBar({ name, level, color }) {
  const [ref, inView] = useInView(0.5);
  return (
    <div ref={ref} style={{ marginBottom: "1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: COLORS.textMuted }}>{name}</span>
        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: color }}>{level}%</span>
      </div>
      <div style={{ height: 4, background: "rgba(255,255,255,0.05)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: 2,
          background: `linear-gradient(90deg, ${color}, ${color}88)`,
          width: inView ? `${level}%` : "0%",
          transition: "width 1.2s cubic-bezier(0.4,0,0.2,1) 0.2s",
          boxShadow: `0 0 8px ${color}`,
        }} />
      </div>
    </div>
  );
}

function Skills() {
  const [ref, inView] = useInView(0.1);
  const cats = [
    {
      title: "Offensive Security",
      skills: [
        { name: "Web Application Pentesting", level: 92, color: COLORS.red },
        { name: "VAPT / Vulnerability Research", level: 90, color: COLORS.red },
        { name: "Active Directory Attacks", level: 78, color: COLORS.red },
        { name: "Red Teaming (CRTP)", level: 82, color: COLORS.red },
      ]
    },
    {
      title: "Security Tools",
      skills: [
        { name: "Metasploit / Burp Suite", level: 88, color: COLORS.accent },
        { name: "Wireshark / Nmap", level: 90, color: COLORS.accent },
        { name: "Bloodhound / Nuclei", level: 80, color: COLORS.accent },
        { name: "Ghidra / Reverse Eng.", level: 70, color: COLORS.accent },
      ]
    },
    {
      title: "DevSecOps & Cloud",
      skills: [
        { name: "AWS / GCP / Terraform", level: 82, color: COLORS.green },
        { name: "Docker / Kubernetes", level: 85, color: COLORS.green },
        { name: "CI/CD Security (Jenkins)", level: 84, color: COLORS.green },
        { name: "SIEM / SOAR (Wazuh, n8n)", level: 80, color: COLORS.green },
      ]
    },
    {
      title: "Languages & Dev",
      skills: [
        { name: "Python / Bash", level: 88, color: "#aa44ff" },
        { name: "JavaScript / TypeScript", level: 80, color: "#aa44ff" },
        { name: "C / C++", level: 72, color: "#aa44ff" },
        { name: "React / Node.js", level: 78, color: "#aa44ff" },
      ]
    },
  ];

  return (
    <section id="skills" ref={ref} style={{ padding: "6rem 2rem", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
          <SectionHeader label="// 05 — SKILLS" title="Technical Arsenal" sub="Full-stack security competency across offensive, defensive, cloud, and development domains." />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "2rem", opacity: inView ? 1 : 0, transition: "opacity 0.8s ease 0.2s" }}>
          {cats.map(cat => (
            <div key={cat.title} style={{ padding: "1.5rem", border: `1px solid ${COLORS.border}`, borderRadius: 12, background: COLORS.bgCard }}>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.textDim, letterSpacing: 2, marginBottom: "1.25rem" }}>{cat.title.toUpperCase()}</div>
              {cat.skills.map(s => <SkillBar key={s.name} {...s} />)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CERTIFICATIONS ────────────────────────────────────────────────────────
function Certifications() {
  const [ref, inView] = useInView(0.2);
  const certs = [
    { name: "CRTP", full: "Certified Red Team Professional", issuer: "Altered Security", color: COLORS.red, icon: "🎯" },
    { name: "CEH v13", full: "Certified Ethical Hacker", issuer: "EC-Council", color: COLORS.accent, icon: "🔐" },
    { name: "CNSP", full: "Certified Network Security Practitioner", issuer: "SecOps Group", color: COLORS.green, icon: "🌐" },
  ];

  return (
    <section ref={ref} style={{ padding: "6rem 2rem", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
          <SectionHeader label="// 06 — CERTIFICATIONS" title="Industry Credentials" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1.5rem", opacity: inView ? 1 : 0, transition: "opacity 0.8s ease 0.2s" }}>
          {certs.map(c => (
            <div key={c.name} style={{
              padding: "2rem", border: `1px solid ${COLORS.border}`,
              borderRadius: 16, background: COLORS.bgCard, textAlign: "center",
              transition: "all 0.3s",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = c.color + "60"; e.currentTarget.style.boxShadow = `0 0 30px ${c.color}18`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.boxShadow = "none"; }}
            >
              <div style={{ fontSize: 36, marginBottom: "1rem" }}>{c.icon}</div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, color: c.color, marginBottom: 4 }}>{c.name}</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.textMuted, marginBottom: 8 }}>{c.full}</div>
              <div style={{ fontSize: 12, color: COLORS.textDim }}>{c.issuer}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── TRYHACKME ─────────────────────────────────────────────────────────────
function TryHackMe() {
  const [ref, inView] = useInView(0.2);
  return (
    <section ref={ref} style={{ padding: "6rem 2rem", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
          <SectionHeader label="// 07 — TRYHACKME" title="Competitive Hacking" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", opacity: inView ? 1 : 0, transition: "opacity 0.8s ease 0.2s" }}>
          <div style={{ padding: "2.5rem", border: `1px solid ${COLORS.border}`, borderRadius: 16, background: COLORS.bgCard }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", marginBottom: "2rem" }}>
              <div style={{
                width: 64, height: 64, borderRadius: 12,
                background: "linear-gradient(135deg, #212c3a, #1b2333)",
                border: `2px solid ${COLORS.accent}40`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 28,
              }}>🏆</div>
              <div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: COLORS.text }}>TryHackMe</div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.accent }}>@VashuVats</div>
              </div>
            </div>
            {[
              { label: "Global Ranking", value: "Top 1%", color: COLORS.accent },
              { label: "Rooms Completed", value: "200+", color: COLORS.green },
              { label: "Paths Finished", value: "Multiple", color: "#ff9500" },
            ].map(s => (
              <div key={s.label} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: COLORS.textMuted }}>{s.label}</span>
                <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 700, color: s.color }}>{s.value}</span>
              </div>
            ))}
          </div>

          <div style={{ padding: "2.5rem", border: `1px solid ${COLORS.border}`, borderRadius: 16, background: COLORS.bgCard }}>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.textDim, letterSpacing: 2, marginBottom: "1.5rem" }}>COMPLETED PATHS & ROOMS</div>
            {["Jr Penetration Tester", "SOC Level 1 & 2", "Red Teaming Fundamentals", "Active Directory Attacks", "Web Fundamentals", "Privilege Escalation", "Network Security", "Malware Analysis Basics"].map(r => (
              <div key={r} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.green, boxShadow: `0 0 6px ${COLORS.green}` }} />
                <span style={{ fontSize: 13, color: COLORS.textMuted }}>{r}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── WRITING ───────────────────────────────────────────────────────────────
function Writing() {
  const [ref, inView] = useInView(0.2);
  const articles = [
    { title: "Exploiting SQL Injection in Modern Web Applications", platform: "Medium", reads: "2.4k", tag: "SQLi" },
    { title: "Building a Home SOC Lab with Wazuh and n8n SOAR", platform: "Medium", reads: "3.1k", tag: "Blue Team" },
    { title: "Red Team Tactics: Active Directory Privilege Escalation", platform: "Medium", reads: "1.8k", tag: "Red Team" },
    { title: "DevSecOps: Integrating Security into Your CI/CD Pipeline", platform: "Medium", reads: "2.9k", tag: "DevSecOps" },
  ];

  return (
    <section ref={ref} style={{ padding: "6rem 2rem", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
          <SectionHeader label="// 08 — TECHNICAL WRITING" title="Published Research" sub="Cybersecurity articles and research write-ups on Medium, covering offensive techniques, defensive architectures, and security tooling." />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1.25rem", opacity: inView ? 1 : 0, transition: "opacity 0.8s ease 0.2s" }}>
          {articles.map((a, i) => (
            <div key={i} style={{
              padding: "1.5rem", border: `1px solid ${COLORS.border}`,
              borderRadius: 12, background: COLORS.bgCard, transition: "all 0.25s",
              cursor: "pointer",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = COLORS.borderHover; e.currentTarget.style.background = COLORS.bgCardHover; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.background = COLORS.bgCard; }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ padding: "3px 10px", borderRadius: 4, fontSize: 10, fontFamily: "'Space Mono', monospace", background: COLORS.accentGlow2, color: COLORS.accent, border: `1px solid ${COLORS.border}` }}>{a.tag}</span>
                <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: COLORS.textDim }}>{a.reads} reads</span>
              </div>
              <h4 style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 600, color: COLORS.text, lineHeight: 1.5, marginBottom: 8 }}>{a.title}</h4>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: COLORS.textDim }}>{a.platform}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CONTACT ───────────────────────────────────────────────────────────────
function Contact() {
  const [ref, inView] = useInView(0.2);
  const links = [
    { label: "Email", value: "vashuvats1@gmail.com", href: "mailto:vashuvats1@gmail.com", icon: "📧" },
    { label: "LinkedIn", value: "linkedin.com/in/vashu-vats", href: "https://linkedin.com/in/vashu-vats", icon: "💼" },
    { label: "GitHub", value: "github.com/VashuVats", href: "https://github.com/VashuVats", icon: "⚡" },
    { label: "Phone", value: "+91 8860393870", href: "tel:+918860393870", icon: "📱" },
  ];

  return (
    <section id="contact" ref={ref} style={{ padding: "6rem 2rem 8rem", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
        <div style={{ opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.accent, letterSpacing: 3, marginBottom: 16 }}>// 09 — CONTACT</div>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, color: COLORS.text, letterSpacing: -2, marginBottom: "1rem" }}>
            Let's Work Together
          </h2>
          <p style={{ fontSize: 16, color: COLORS.textMuted, marginBottom: "3rem", lineHeight: 1.7 }}>
            Available for penetration testing engagements, security assessments, red team operations, and DevSecOps consulting. Open to collaborations on vulnerability research and open-source security projects.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "1rem", opacity: inView ? 1 : 0, transition: "opacity 0.8s ease 0.2s" }}>
          {links.map(l => (
            <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
              style={{
                display: "flex", alignItems: "center", gap: 16,
                padding: "1.25rem 1.5rem", border: `1px solid ${COLORS.border}`,
                borderRadius: 12, background: COLORS.bgCard, textDecoration: "none",
                transition: "all 0.25s",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = COLORS.borderHover; e.currentTarget.style.boxShadow = `0 0 20px ${COLORS.accentGlow}`; e.currentTarget.style.background = COLORS.bgCardHover; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.background = COLORS.bgCard; }}
            >
              <span style={{ fontSize: 20 }}>{l.icon}</span>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: COLORS.textDim, letterSpacing: 1, marginBottom: 2 }}>{l.label}</div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: COLORS.text }}>{l.value}</div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FOOTER ────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{
      padding: "2rem", borderTop: `1px solid ${COLORS.border}`,
      position: "relative", zIndex: 1, textAlign: "center",
    }}>
      <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: COLORS.textDim }}>
        © 2025 Vashu Vats — Built with precision. Secured by design.
      </span>
    </footer>
  );
}

// ─── MAIN APP ──────────────────────────────────────────────────────────────
export default function App() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;700;800&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { background: ${COLORS.bg}; color: ${COLORS.text}; overflow-x: hidden; }
        @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0; } }
        @keyframes pulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.6; transform:scale(1.2); } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: ${COLORS.bg}; }
        ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 2px; }
      `}</style>
      <GridBg />
      <ParticleCanvas />
      <Nav />
      <main>
        <Hero />
        <StatsSection />
        <About />
        <CVESection />
        <HallOfFame />
        <Projects />
        <Skills />
        <Certifications />
        <TryHackMe />
        <Writing />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
