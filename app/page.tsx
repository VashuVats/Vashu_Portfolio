"use client";

import { useEffect, useRef, useState } from "react";
import {
  COLORS,
  useInView,
  useMouse,
  GridBg,
  ParticleCanvas,
  Nav,
  SectionHeader,
  Footer,
} from "./lib/shared";

// ─── Hacker Avatar (mouse-tracking eyes) ────────────────────────────────────

function HackerAvatar() {
  const mouse = useMouse();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    // Eye level is at roughly 42% down the SVG
    const fcx = rect.left + rect.width * 0.5;
    const fcy = rect.top + rect.height * 0.42;
    const dx = mouse.x - fcx;
    const dy = mouse.y - fcy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const max = 4;
    setPupil({
      x: dist > 0 ? (dx / dist) * max : 0,
      y: dist > 0 ? (dy / dist) * max : 0,
    });
  }, [mouse]);

  const p = pupil;
  const G = "#00ff88";

  return (
    <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center" }}>

      <svg
        ref={svgRef}
        viewBox="0 0 360 480"
        width="440"
        height="540"
        style={{ position: "relative", zIndex: 1, overflow: "visible" }}
        aria-label="Anonymous mask avatar with tracking eyes"
      >
        <defs>
          <filter id="greenGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="6" result="g" />
            <feMerge>
              <feMergeNode in="g" /><feMergeNode in="g" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="g" />
            <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="faceEdgeGlow" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="8" result="g" />
            <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <radialGradient id="faceGrad" cx="50%" cy="38%" r="58%">
            <stop offset="0%"  stopColor="#0b1a10" />
            <stop offset="65%" stopColor="#050e08" />
            <stop offset="100%" stopColor="#020608" />
          </radialGradient>
          <radialGradient id="cheekL" cx="60%" cy="50%" r="55%">
            <stop offset="0%"  stopColor={G} stopOpacity="0.20" />
            <stop offset="100%" stopColor={G} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cheekR" cx="40%" cy="50%" r="55%">
            <stop offset="0%"  stopColor={G} stopOpacity="0.20" />
            <stop offset="100%" stopColor={G} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="eyeGrad" cx="50%" cy="40%" r="55%">
            <stop offset="0%"  stopColor="#001f0c" />
            <stop offset="100%" stopColor="#000c06" />
          </radialGradient>
        </defs>

        {/* ── MASK FACE SHAPE (Guy Fawkes silhouette) ── */}
        {/*
          Forehead: narrow ~x100-260
          Cheekbones: wide ~x52-308  (widest at y≈215)
          Jaw: tapers ~x88-272
          Chin: pointed, ends y≈358
        */}
        <defs>
          <clipPath id="maskClip">
            <path d="
              M 180 80
              C 220 80, 260 94, 282 122
              C 308 154, 314 192, 308 228
              C 302 262, 280 292, 255 315
              C 236 333, 210 346, 180 352
              C 150 346, 124 333, 105 315
              C 80 292, 58 262, 52 228
              C 46 192, 52 154, 78 122
              C 100 94, 140 80, 180 80 Z
            " />
          </clipPath>
        </defs>


        {/* Face fill */}
        <path
          d="
            M 180 80
            C 220 80, 260 94, 282 122
            C 308 154, 314 192, 308 228
            C 302 262, 280 292, 255 315
            C 236 333, 210 346, 180 352
            C 150 346, 124 333, 105 315
            C 80 292, 58 262, 52 228
            C 46 192, 52 154, 78 122
            C 100 94, 140 80, 180 80 Z
          "
          fill="url(#faceGrad)"
        />

        {/* ── CHEEK BLUSH (fill only, no outline) ── */}
        <ellipse cx="118" cy="252" rx="42" ry="30" fill="url(#cheekL)" />
        <ellipse cx="242" cy="252" rx="42" ry="30" fill="url(#cheekR)" />


        {/* ── EYEBROWS ── */}
        <path d="M 112 170 Q 138 156 165 163"
          fill="none" stroke={G} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 195 163 Q 222 156 248 170"
          fill="none" stroke={G} strokeWidth="3.5" strokeLinecap="round" />

        {/* ── LEFT EYE ── */}
        <ellipse cx="148" cy="198" rx="27" ry="21" fill="url(#eyeGrad)" />
        <ellipse cx="148" cy="198" rx="27" ry="21"
          fill="none" stroke={G} strokeWidth="1.2" opacity="0.45" />
        <ellipse cx="148" cy="198" rx="30" ry="24"
          fill="rgba(0,255,136,0.06)" filter="url(#greenGlow)" />
        {/* iris */}
        <ellipse cx={148 + p.x} cy={198 + p.y} rx="17" ry="14" fill="#002210" />
        {/* pupil glow */}
        <ellipse cx={148 + p.x} cy={198 + p.y} rx="11" ry="9"
          fill={G} filter="url(#softGlow)"
          style={{ animation: "eyePulse 2.5s ease infinite" }} />
        {/* pupil bright */}
        <ellipse cx={148 + p.x} cy={198 + p.y} rx="6.5" ry="5.5" fill="#88ffcc" />
        {/* specular */}
        <ellipse cx={148 + p.x - 2} cy={198 + p.y - 2} rx="2.2" ry="1.6" fill="white" opacity="0.55" />

        {/* ── RIGHT EYE ── */}
        <ellipse cx="212" cy="198" rx="27" ry="21" fill="url(#eyeGrad)" />
        <ellipse cx="212" cy="198" rx="27" ry="21"
          fill="none" stroke={G} strokeWidth="1.2" opacity="0.45" />
        <ellipse cx="212" cy="198" rx="30" ry="24"
          fill="rgba(0,255,136,0.06)" filter="url(#greenGlow)" />
        {/* iris */}
        <ellipse cx={212 + p.x} cy={198 + p.y} rx="17" ry="14" fill="#002210" />
        {/* pupil glow */}
        <ellipse cx={212 + p.x} cy={198 + p.y} rx="11" ry="9"
          fill={G} filter="url(#softGlow)"
          style={{ animation: "eyePulse 2.5s ease infinite" }} />
        {/* pupil bright */}
        <ellipse cx={212 + p.x} cy={198 + p.y} rx="6.5" ry="5.5" fill="#88ffcc" />
        {/* specular */}
        <ellipse cx={212 + p.x - 2} cy={198 + p.y - 2} rx="2.2" ry="1.6" fill="white" opacity="0.55" />

        {/* ── NOSE ── */}
        <path d="M 176 232 Q 170 250 160 258 Q 172 264 180 262 Q 188 264 200 258 Q 190 250 184 232"
          fill="none" stroke={G} strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />

        {/* ── MOUSTACHE ── */}
        {/* Upper curve — left half */}
        <path d="M 180 278 Q 165 268 148 272 Q 138 274 132 268"
          fill="none" stroke={G} strokeWidth="2.2" strokeLinecap="round" />
        {/* Upper curve — right half */}
        <path d="M 180 278 Q 195 268 212 272 Q 222 274 228 268"
          fill="none" stroke={G} strokeWidth="2.2" strokeLinecap="round" />
        {/* Left curl tip */}
        <path d="M 132 268 Q 127 263 130 257"
          fill="none" stroke={G} strokeWidth="1.8" strokeLinecap="round" />
        {/* Right curl tip */}
        <path d="M 228 268 Q 233 263 230 257"
          fill="none" stroke={G} strokeWidth="1.8" strokeLinecap="round" />
        {/* Lower moustache filled body */}
        <path d="
          M 132 268 Q 148 282 163 276 Q 172 272 180 273
          Q 188 272 197 276 Q 212 282 228 268
          Q 222 280 212 285 Q 200 290 186 286
          Q 183 285 180 286 Q 177 285 174 286
          Q 160 290 148 285 Q 138 280 132 268 Z
        " fill="#011a0a" stroke={G} strokeWidth="1.2" opacity="0.92" />

        {/* ── SMIRK / MOUTH ── */}
        <path d="M 152 313 Q 166 322 180 320 Q 194 322 208 313"
          fill="none" stroke={G} strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        <path d="M 152 313 Q 147 318 150 325"
          fill="none" stroke={G} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        <path d="M 208 313 Q 213 318 210 325"
          fill="none" stroke={G} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />

        {/* ── CHIN / POINTED GOATEE ── */}
        <path d="M 163 338 Q 180 334 197 338 Q 194 356 180 372 Q 166 356 163 338 Z"
          fill="#011a0a" stroke={G} strokeWidth="1.6" opacity="0.88" />

        {/* ── SUBTLE MASK DETAIL LINES ── */}
        {/* Forehead */}
        <path d="M 152 148 Q 180 143 208 148"
          fill="none" stroke={G} strokeWidth="0.8" opacity="0.18" />
        {/* Cheekbone left */}
        <path d="M 100 220 Q 106 234 110 248"
          fill="none" stroke={G} strokeWidth="0.8" opacity="0.18" />
        {/* Cheekbone right */}
        <path d="M 260 220 Q 254 234 250 248"
          fill="none" stroke={G} strokeWidth="0.8" opacity="0.18" />

        {/* ── FLOATING CODE PARTICLES ── */}
        {[
          { x: 18,  y: 118, t: "0x1337", c: "rgba(0,255,136,0.22)" },
          { x: 300, y: 132, t: "CVE",    c: "rgba(0,255,136,0.22)" },
          { x: 14,  y: 260, t: "sudo",   c: "rgba(0,255,136,0.18)" },
          { x: 312, y: 245, t: "0xff",   c: "rgba(0,255,136,0.18)" },
          { x: 25,  y: 395, t: "nmap",   c: "rgba(0,255,136,0.15)" },
          { x: 308, y: 380, t: "VAPT",   c: "rgba(0,255,136,0.15)" },
          { x: 42,  y: 455, t: ">_",     c: "rgba(0,255,136,0.13)" },
          { x: 298, y: 448, t: "XSS",    c: "rgba(0,255,136,0.13)" },
        ].map((item) => (
          <text key={item.t} x={item.x} y={item.y}
            fontFamily="'Space Mono', monospace" fontSize="10"
            fill={item.c} style={{ userSelect: "none" }}>
            {item.t}
          </text>
        ))}

        {/* Eye ambient face cast */}
        <ellipse cx="148" cy="198" rx="32" ry="26"
          fill="rgba(0,255,136,0.025)" filter="url(#greenGlow)" />
        <ellipse cx="212" cy="198" rx="32" ry="26"
          fill="rgba(0,255,136,0.025)" filter="url(#greenGlow)" />
      </svg>
    </div>
  );
}


// ─── Typewriter hook (home-only) ──────────────────────────────────────────────

function useTypewriter(lines: string[], speed = 60, pause = 900) {
  const [display, setDisplay] = useState<string[]>([]);
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);

  useEffect(() => {
    if (lineIdx >= lines.length) return;

    const line = lines[lineIdx];

    if (charIdx < line.length) {
      const id = window.setTimeout(() => {
        setDisplay((prev) => {
          const next = [...prev];
          if (charIdx === 0) next.push("");
          next[next.length - 1] = line.slice(0, charIdx + 1);
          return next;
        });
        setCharIdx((c) => c + 1);
      }, speed);
      return () => window.clearTimeout(id);
    }

    const id = window.setTimeout(() => {
      setLineIdx((l) => l + 1);
      setCharIdx(0);
    }, pause);
    return () => window.clearTimeout(id);
  }, [lineIdx, charIdx, lines, speed, pause]);

  return { display, done: lineIdx >= lines.length };
}

// ─── Terminal ─────────────────────────────────────────────────────────────────

function Terminal() {
  const termLines = [
    "$ whoami",
    "> vashu_vats",
    "$ cat /etc/roles",
    "> Security Researcher | Red Teamer | DevSecOps Engineer",
    "$ grep -r 'CVE' ./achievements/ | wc -l",
    "> 10 Zero-Day vulnerabilities assigned",
    "$ cat hall_of_fame.txt",
    "$ ./initialize_portfolio.sh",
    "> Loading secure systems architect... [DONE]",
  ];

  const { display, done } = useTypewriter(termLines, 45, 600);

  return (
    <div
      style={{
        background: "rgba(5,8,16,0.9)",
        border: `1px solid ${COLORS.border}`,
        borderRadius: 8,
        padding: "1.5rem",
        fontFamily: "'Space Mono', monospace",
        fontSize: 13,
        lineHeight: 1.8,
        maxWidth: 560,
        width: "100%",
        boxShadow: `0 0 40px ${COLORS.accentGlow}, 0 0 80px rgba(0,212,255,0.04)`,
        backdropFilter: "blur(8px)",
      }}
    >
      <div style={{ display: "flex", gap: 6, marginBottom: "1rem" }}>
        {["#ff5f56", "#ffbd2e", "#27c93f"].map((color) => (
          <div
            key={color}
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: color,
            }}
          />
        ))}
        <span style={{ marginLeft: 8, color: COLORS.textDim, fontSize: 11 }}>
          terminal — bash
        </span>
      </div>
      {display.map((line, index) => (
        <div
          key={`${line}-${index}`}
          style={{
            color: line.startsWith("$")
              ? COLORS.accent
              : line.startsWith(">")
              ? COLORS.green
              : COLORS.text,
            opacity: index === display.length - 1 ? 1 : 0.85,
          }}
        >
          {line}
          {index === display.length - 1 && !done ? (
            <span
              style={{
                animation: "blink 1s step-end infinite",
                marginLeft: 2,
                color: COLORS.accent,
              }}
            >
              █
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function Hero() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setVisible(true), 100);
    return () => window.clearTimeout(id);
  }, []);

  const taglines = [
    "Security Researcher.",
    "Red Teamer.",
    "DevSecOps Engineer.",
  ];
  const [tagIdx, setTagIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(
      () => setTagIdx((i) => (i + 1) % taglines.length),
      2500,
    );
    return () => window.clearInterval(id);
  }, [taglines.length]);

  return (
    <section
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        padding: "8rem 2rem 4rem",
        position: "relative",
        zIndex: 1,
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          width: "100%",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "4rem",
          alignItems: "center",
        }}
      >
        <div
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(30px)",
            transition: "all 0.8s ease",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 14px",
              border: `1px solid ${COLORS.border}`,
              borderRadius: 20,
              marginBottom: "1.5rem",
              background: COLORS.accentGlow2,
            }}
          >
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: COLORS.green,
                boxShadow: `0 0 6px ${COLORS.green}`,
                animation: "pulse 2s ease infinite",
              }}
            />
            <span
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 11,
                color: COLORS.textMuted,
                letterSpacing: 1,
              }}
            >
              AVAILABLE FOR ENGAGEMENTS
            </span>
          </div>

          <h1
            style={{
              fontSize: "clamp(2.5rem, 5vw, 4.5rem)",
              fontWeight: 700,
              fontFamily: "'Syne', sans-serif",
              color: COLORS.text,
              lineHeight: 1.05,
              marginBottom: "1rem",
              letterSpacing: -2,
            }}
          >
            Vashu Vats
          </h1>

          <div
            style={{
              height: "2.5rem",
              marginBottom: "1rem",
              overflow: "hidden",
              position: "relative",
            }}
          >
            {taglines.map((tagline, index) => (
              <div
                key={tagline}
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: "clamp(1rem, 2vw, 1.2rem)",
                  color: COLORS.accent,
                  transform: `translateY(${(index - tagIdx) * 40}px)`,
                  transition: "transform 0.4s cubic-bezier(0.4,0,0.2,1)",
                  position: "absolute",
                }}
              >
                {tagline}
              </div>
            ))}
          </div>

          <p
            style={{
              fontSize: 16,
              color: COLORS.textMuted,
              lineHeight: 1.7,
              marginBottom: "2rem",
              maxWidth: 440,
            }}
          >
            Building secure systems and breaking insecure ones. 12 GitHub
            advisories credited to my name. NASA Hall of Fame. Acknowledged by
            CERT-In, NCIIPC, Amazon, and the EU.
          </p>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <a
              href="/disclosure"
              style={{
                padding: "12px 28px",
                background: COLORS.accent,
                color: COLORS.bg,
                borderRadius: 6,
                fontFamily: "'Space Mono', monospace",
                fontSize: 12,
                fontWeight: 700,
                textDecoration: "none",
                letterSpacing: 1,
                transition: "all 0.2s",
                boxShadow: `0 0 20px ${COLORS.accentGlow}`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#00f5ff";
                e.currentTarget.style.boxShadow =
                  "0 0 30px rgba(0,212,255,0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = COLORS.accent;
                e.currentTarget.style.boxShadow = `0 0 20px ${COLORS.accentGlow}`;
              }}
            >
              VIEW CVEs →
            </a>
            <a
              href="#contact"
              style={{
                padding: "12px 28px",
                border: `1px solid ${COLORS.border}`,
                color: COLORS.text,
                borderRadius: 6,
                fontFamily: "'Space Mono', monospace",
                fontSize: 12,
                textDecoration: "none",
                letterSpacing: 1,
                transition: "all 0.2s",
                background: "transparent",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = COLORS.accent;
                e.currentTarget.style.color = COLORS.accent;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = COLORS.border;
                e.currentTarget.style.color = COLORS.text;
              }}
            >
              GET IN TOUCH
            </a>
            <a
              href="https://drive.google.com/file/d/1XXEgHdv-zcdCyH9jbkgNPAVhL2rsyywI/view"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: "12px 28px",
                border: `1px solid rgba(0,255,136,0.35)`,
                color: "#00ff88",
                borderRadius: 6,
                fontFamily: "'Space Mono', monospace",
                fontSize: 12,
                textDecoration: "none",
                letterSpacing: 1,
                transition: "all 0.2s",
                background: "rgba(0,255,136,0.06)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(0,255,136,0.15)";
                e.currentTarget.style.borderColor = "#00ff88";
                e.currentTarget.style.boxShadow = "0 0 18px rgba(0,255,136,0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(0,255,136,0.06)";
                e.currentTarget.style.borderColor = "rgba(0,255,136,0.35)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <span style={{ fontSize: 14 }}>📄</span> VIEW RÉSUMÉ
            </a>
          </div>
        </div>

        <div
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(30px)",
            transition: "all 0.8s ease 0.3s",
          }}
        >
          <HackerAvatar />
        </div>
      </div>
    </section>
  );
}

// ─── About ────────────────────────────────────────────────────────────────────

function About() {
  const [ref, inView] = useInView(0.2);

  return (
    <section
      id="about"
      ref={ref}
      style={{ padding: "6rem 2rem", position: "relative", zIndex: 1 }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? "translateX(0)" : "translateX(-30px)",
            transition: "all 0.7s ease",
          }}
        >
          <SectionHeader label="// 01 — ABOUT" title="Who I Am" />
          <p style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.85, marginBottom: "1.5rem" }}>
            I&apos;m a security researcher and red teamer pursuing B.Tech in Computer Science at ABES Engineering College, Ghaziabad. My work spans the full offensive security lifecycle — from identifying novel zero-day vulnerabilities in production software to building enterprise-grade DevSecOps pipelines.
          </p>
          <p style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.85, marginBottom: "1.5rem" }}>
            With 10 assigned CVEs across critical open-source projects — including SQLi, XSS, IDOR, and Business Logic flaws — I&apos;ve contributed to securing systems used by millions. My disclosures have been recognized by NASA, CERT-In, NCIIPC, Amazon, the EU, and takeUforward.
          </p>
          <p style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.85, marginBottom: "1.5rem" }}>
            On the internship front, I&apos;ve worked with the <span style={{ color: COLORS.accent }}>UP Police Cyber Cell</span> — completing hands-on training in Cyber Forensics, OSINT, and Dark Web Intelligence — and with a <span style={{ color: COLORS.accent }}>Stealth Startup</span> where I conducted VAPT, web application pentesting, and automated security workflows using Python.
          </p>
          <p style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.85 }}>
            Beyond offensive work, I architect real-world security solutions: automated CI/CD pipelines with integrated SAST/SCA, SOAR home labs with live threat detection, and AI-augmented network scanning tools. I believe in building security in — not bolting it on.
          </p>
          <div style={{ marginTop: "2rem", display: "flex", flexWrap: "wrap", gap: 8 }}>
            {["Offensive Security", "Vulnerability Research", "Cloud Security", "DevSecOps", "Red Teaming", "AI for Cybersecurity"].map((tag) => (
              <span
                key={tag}
                style={{
                  padding: "6px 14px",
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 4,
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 11,
                  color: COLORS.accent,
                  background: COLORS.accentGlow2,
                  letterSpacing: 0.5,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Experience ───────────────────────────────────────────────────────────────

function Experience() {
  const [ref, inView] = useInView(0.2);
  const roles = [
    {
      title: "Cyber Security Intern",
      company:
        "UTTAR PRADESH POLICE (" +
        '"' +
        "सुरक्षा आपकी, संकल्प हमारा" +
        '"' +
        ")",
      type: "Internship",
      date: "Jun 2026 · 1 mo",
      location: "Amroha, Uttar Pradesh, India · On-site",
      color: COLORS.red,
      icon: "👮",
      bullets: [
        "Completed specialized training in Cyber Forensics, Cybercrime Investigation, Cyber Laws, OSINT, Dark Web Intelligence, and related cybersecurity domains.",
        "Built an OSINT platform project, secured 1st place in a CTF organized by Amroha Police, and actively participated in sports and cultural activities during the internship.",
      ],
    },
    {
      title: "VAPT Intern",
      company: "Stealth Startup",
      type: "Internship",
      date: "Dec 2025 – Feb 2026 · 3 mos",
      location: "Remote",
      color: COLORS.accent,
      icon: "🕶️",
      bullets: [
        "Performed VAPT and web application penetration testing, contributed to source code reviews, and automated security tasks using Python.",
        "Discovered and reported several security vulnerabilities and misconfigurations.",
      ],
    },
  ];

  return (
    <section
      id="experience"
      ref={ref}
      style={{ padding: "6rem 2rem", position: "relative", zIndex: 1 }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.6s ease",
          }}
        >
          <SectionHeader
            label="// 02 — EXPERIENCE"
            title="Work Experience"
            sub="Field work, hands-on investigation, and security testing across public-sector and startup environments."
          />
        </div>
        <div
          style={{
            display: "grid",
            gap: "1.5rem",
            opacity: inView ? 1 : 0,
            transition: "opacity 0.8s ease 0.2s",
          }}
        >
          {roles.map((role) => (
            <div
              key={`${role.title}-${role.company}`}
              style={{
                padding: "2rem",
                border: `1px solid ${COLORS.border}`,
                borderRadius: 16,
                background: COLORS.bgCard,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 16,
                  marginBottom: 16,
                  flexWrap: "wrap",
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    background: `linear-gradient(135deg, ${role.color}33, ${COLORS.bgCardHover})`,
                    border: `1px solid ${role.color}40`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 26,
                    flexShrink: 0,
                  }}
                >
                  {role.icon}
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: "'Syne', sans-serif",
                      fontSize: 22,
                      fontWeight: 800,
                      color: COLORS.text,
                      marginBottom: 4,
                    }}
                  >
                    {role.title}
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      color: COLORS.textMuted,
                      marginBottom: 6,
                    }}
                  >
                    {role.company} · {role.type}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 11,
                      color: COLORS.textDim,
                      marginBottom: 4,
                    }}
                  >
                    {role.date}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 11,
                      color: COLORS.textDim,
                    }}
                  >
                    {role.location}
                  </div>
                </div>
              </div>
              <div style={{ display: "grid", gap: 12 }}>
                {role.bullets.map((bullet) => (
                  <div
                    key={bullet}
                    style={{
                      display: "flex",
                      gap: 10,
                      color: COLORS.textMuted,
                      lineHeight: 1.7,
                    }}
                  >
                    <span style={{ color: role.color, flexShrink: 0 }}>•</span>
                    <span>{bullet}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Certifications ───────────────────────────────────────────────────────────

function Certifications() {
  const [ref, inView] = useInView(0.2);
  const certs = [
    {
      name: "CRTP",
      full: "Certified Red Team Professional",
      issuer: "Altered Security",
      color: COLORS.red,
      icon: "🎯",
    },
    {
      name: "CEH v13",
      full: "Certified Ethical Hacker",
      issuer: "EC-Council",
      color: COLORS.accent,
      icon: "🔐",
    },
    {
      name: "CNSP",
      full: "Certified Network Security Practitioner",
      issuer: "SecOps Group",
      color: COLORS.green,
      icon: "🌐",
    },
  ];

  return (
    <section
      id="certifications"
      ref={ref}
      style={{ padding: "6rem 2rem", position: "relative", zIndex: 1 }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.6s ease",
          }}
        >
          <SectionHeader
            label="// 03 — CERTIFICATIONS"
            title="Industry Credentials"
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1.5rem",
            opacity: inView ? 1 : 0,
            transition: "opacity 0.8s ease 0.2s",
          }}
        >
          {certs.map((cert) => (
            <div
              key={cert.name}
              style={{
                padding: "2rem",
                border: `1px solid ${COLORS.border}`,
                borderRadius: 16,
                background: COLORS.bgCard,
                textAlign: "center",
                transition: "all 0.3s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = `${cert.color}60`;
                e.currentTarget.style.boxShadow = `0 0 30px ${cert.color}18`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = COLORS.border;
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{ fontSize: 36, marginBottom: "1rem" }}>
                {cert.icon}
              </div>
              <div
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: 28,
                  fontWeight: 800,
                  color: cert.color,
                  marginBottom: 4,
                }}
              >
                {cert.name}
              </div>
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 11,
                  color: COLORS.textMuted,
                  marginBottom: 8,
                }}
              >
                {cert.full}
              </div>
              <div style={{ fontSize: 12, color: COLORS.textDim }}>
                {cert.issuer}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Contact ──────────────────────────────────────────────────────────────────

function Contact() {
  const [ref, inView] = useInView(0.2);
  const links = [
    {
      label: "Email",
      value: "vashuvats1@gmail.com",
      href: "mailto:vashuvats1@gmail.com",
      icon: "📧",
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/vashu-vats-523a43203",
      href: "https://www.linkedin.com/in/vashu-vats-523a43203",
      icon: "💼",
    },
    {
      label: "GitHub",
      value: "github.com/VashuVats",
      href: "https://github.com/VashuVats",
      icon: "⚡",
    },
    {
      label: "Phone",
      value: "+91 8860393870",
      href: "tel:+918860393870",
      icon: "📱",
    },
  ];

  return (
    <section
      id="contact"
      ref={ref}
      style={{ padding: "6rem 2rem 8rem", position: "relative", zIndex: 1 }}
    >
      <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
        <div
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.6s ease",
          }}
        >
          <div
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 11,
              color: COLORS.accent,
              letterSpacing: 3,
              marginBottom: 16,
            }}
          >
            {"// 04 — CONTACT"}
          </div>
          <h2
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              fontWeight: 800,
              color: COLORS.text,
              letterSpacing: -2,
              marginBottom: "1rem",
            }}
          >
            Let&apos;s Work Together
          </h2>
          <p
            style={{
              fontSize: 16,
              color: COLORS.textMuted,
              marginBottom: "3rem",
              lineHeight: 1.7,
            }}
          >
            Available for penetration testing engagements, security assessments,
            red team operations, and DevSecOps consulting. Open to
            collaborations on vulnerability research and open-source security
            projects.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1rem",
            opacity: inView ? 1 : 0,
            transition: "opacity 0.8s ease 0.2s",
          }}
        >
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "1.25rem 1.5rem",
                border: `1px solid ${COLORS.border}`,
                borderRadius: 12,
                background: COLORS.bgCard,
                textDecoration: "none",
                transition: "all 0.25s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = COLORS.borderHover;
                e.currentTarget.style.boxShadow = `0 0 20px ${COLORS.accentGlow}`;
                e.currentTarget.style.background = COLORS.bgCardHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = COLORS.border;
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.background = COLORS.bgCard;
              }}
            >
              <span style={{ fontSize: 20 }}>{link.icon}</span>
              <div style={{ textAlign: "left" }}>
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 10,
                    color: COLORS.textDim,
                    letterSpacing: 1,
                    marginBottom: 2,
                  }}
                >
                  {link.label}
                </div>
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 12,
                    color: COLORS.text,
                  }}
                >
                  {link.value}
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Home Page ────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;700;800&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { background: ${COLORS.bg}; color: ${COLORS.text}; overflow-x: hidden; }
        @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0; } }
        @keyframes eyePulse { 0%,100% { opacity:0.85; } 50% { opacity:1; } }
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
        <About />
        <Experience />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
