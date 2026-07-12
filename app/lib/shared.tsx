"use client";

import { useEffect, useRef, useState } from "react";

// ─── Design Tokens ────────────────────────────────────────────────────────────

export const COLORS = {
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
} as const;

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView] as const;
}

export function useMouse() {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (event: MouseEvent) =>
      setPos({ x: event.clientX, y: event.clientY });
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  return pos;
}

// ─── Background Components ────────────────────────────────────────────────────

export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouse = useMouse();
  const mouseRef = useRef(mouse);

  useEffect(() => {
    mouseRef.current = mouse;
  }, [mouse]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let animationId = 0;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);

    const count = Math.max(24, Math.floor((width * height) / 18000));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.4 + 0.1,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const { x: mx, y: my } = mouseRef.current;

      const glow = ctx.createRadialGradient(mx, my, 0, mx, my, 250);
      glow.addColorStop(0, "rgba(0,212,255,0.04)");
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const dx = mx - p.x;
        const dy = my - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const alpha =
          dist < 150 ? p.alpha + (1 - dist / 150) * 0.3 : p.alpha;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,212,255,${alpha})`;
        ctx.fill();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0,212,255,${0.08 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animationId = window.requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
        opacity: 0.7,
      }}
    />
  );
}

export function GridBg() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        backgroundImage: `
          linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
        `,
        backgroundSize: "60px 60px",
      }}
    />
  );
}

// ─── Navigation ───────────────────────────────────────────────────────────────

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const links = [
    { label: "About", href: "/#about" },
    { label: "Disclosure", href: "/disclosure" },
    { label: "Projects", href: "/projects" },
    { label: "Blogs", href: "/writing" },
    { label: "Contact", href: "/#contact" },
  ];

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: "0 2rem",
        background: scrolled ? "rgba(5,8,16,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: scrolled ? `1px solid ${COLORS.border}` : "none",
        transition: "all 0.3s ease",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 64,
        }}
      >
        <a href="/" style={{ textDecoration: "none" }}>
          <span
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 14,
              color: COLORS.accent,
              letterSpacing: 2,
            }}
          >
            VV://
          </span>
        </a>
        <div
          style={{
            display: "flex",
            gap: "2rem",
            flexWrap: "wrap",
            justifyContent: "flex-end",
          }}
        >
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 12,
                color: COLORS.textMuted,
                textDecoration: "none",
                letterSpacing: 1,
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = COLORS.accent;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = COLORS.textMuted;
              }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

// ─── Shared Section Header ────────────────────────────────────────────────────

export function SectionHeader({
  label,
  title,
  sub,
}: {
  label: string;
  title: string;
  sub?: string;
}) {
  return (
    <div style={{ marginBottom: "3rem" }}>
      <div
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: 11,
          color: COLORS.accent,
          letterSpacing: 3,
          marginBottom: 12,
        }}
      >
        {label}
      </div>
      <h2
        style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: "clamp(2rem, 4vw, 3rem)",
          fontWeight: 700,
          color: COLORS.text,
          letterSpacing: -1,
          marginBottom: "1rem",
        }}
      >
        {title}
      </h2>
      {sub ? (
        <p
          style={{
            fontSize: 16,
            color: COLORS.textMuted,
            maxWidth: 600,
            lineHeight: 1.7,
          }}
        >
          {sub}
        </p>
      ) : null}
    </div>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

export function Footer() {
  return (
    <footer
      style={{
        padding: "2rem",
        borderTop: `1px solid ${COLORS.border}`,
        position: "relative",
        zIndex: 1,
        textAlign: "center",
      }}
    >
      <span
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: 12,
          color: COLORS.textDim,
        }}
      >
        © 2025 Vashu Vats — Built with precision. Secured by design.
      </span>
    </footer>
  );
}

// ─── Page Shell (wraps every routed page) ────────────────────────────────────

export function PageShell({ children }: { children: React.ReactNode }) {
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
      <main style={{ paddingTop: "4rem" }}>{children}</main>
      <Footer />
    </>
  );
}

// ─── CVE Section ─────────────────────────────────────────────────────────────

function CVECard({
  cve,
  severity,
  project,
  type,
  desc,
}: {
  cve: string;
  severity: "Critical" | "High" | "Moderate" | "Medium" | "Low";
  project: string;
  type: string;
  desc: string;
}) {
  const [hover, setHover] = useState(false);
  const sevColor = {
    Critical: "#ff3366",
    High: "#ff6600",
    Moderate: "#ff9f43",
    Medium: "#ffbd2e",
    Low: "#4aa3ff",
  } as const;

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        padding: "1.5rem",
        border: `1px solid ${hover ? COLORS.borderHover : COLORS.border}`,
        borderRadius: 12,
        background: hover ? COLORS.bgCardHover : COLORS.bgCard,
        transition: "all 0.25s",
        cursor: "default",
        boxShadow: hover ? `0 0 24px ${COLORS.accentGlow}` : "none",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {hover ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 1,
            background: `linear-gradient(90deg, transparent, ${COLORS.accent}, transparent)`,
          }}
        />
      ) : null}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "0.75rem",
          gap: 12,
        }}
      >
        <span
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 12,
            color: COLORS.accent,
          }}
        >
          {cve}
        </span>
        <span
          style={{
            padding: "3px 10px",
            borderRadius: 4,
            fontSize: 11,
            fontFamily: "'Space Mono', monospace",
            background: `${sevColor[severity]}18`,
            color: sevColor[severity],
            border: `1px solid ${sevColor[severity]}40`,
          }}
        >
          {severity}
        </span>
      </div>
      <div
        style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 15,
          fontWeight: 600,
          color: COLORS.text,
          marginBottom: 6,
        }}
      >
        {project}
      </div>
      <div
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: 11,
          color: COLORS.textDim,
          marginBottom: 8,
          letterSpacing: 0.5,
        }}
      >
        {type}
      </div>
      <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.6 }}>
        {desc}
      </div>
    </div>
  );
}

export function CVESection() {
  const [ref, inView] = useInView(0.1);
  const cves = [
    {
      cve: "GHSA-rgj7-vg8v-j4wr",
      severity: "Moderate" as const,
      project: "Ech0",
      type: "Unauthenticated Like Endpoint",
      desc: "Arbitrary engagement metric inflation via an unauthenticated like endpoint on ech0.",
    },
    {
      cve: "GHSA-258c-965c-p3hc",
      severity: "Moderate" as const,
      project: "Daptin",
      type: "Session Management",
      desc: "Insufficient session expiration after password change in Daptin's session handling.",
    },
    {
      cve: "GHSA-rw2c-8rfq-gwfv / CVE-2026-41422",
      severity: "High" as const,
      project: "Daptin",
      type: "SQL Injection",
      desc: "SQL injection via unvalidated goqu.L() calls in the aggregate API.",
    },
    {
      cve: "GHSA-7gcj-phff-2884 / CVE-2026-39320",
      severity: "High" as const,
      project: "Signal K Server",
      type: "ReDoS via WebSocket Paths",
      desc: "Unauthenticated regular expression denial of service in WebSocket subscription paths.",
    },
    {
      cve: "GHSA-xppv-4jrx-qf8m / CVE-2026-40474",
      severity: "High" as const,
      project: "wger",
      type: "Broken Access Control",
      desc: "Broken access control in the global gym configuration update endpoint.",
    },
    {
      cve: "GHSA-cxj8-ggf2-p57c / CVE-2026-34083",
      severity: "Moderate" as const,
      project: "Signal K Server",
      type: "OAuth Code Theft",
      desc: "OAuth authorization code theft via unvalidated host header in the OIDC flow.",
    },
    {
      cve: "GHSA-gfmv-vh34-h2x5 / CVE-2026-33951",
      severity: "Moderate" as const,
      project: "Signal K Server",
      type: "Source Priorities Manipulation",
      desc: "Unauthenticated manipulation of source priorities in Signal K Server.",
    },
    {
      cve: "GHSA-x8hc-fqv3-7gwf / CVE-2026-33950",
      severity: "Critical" as const,
      project: "Signal K Server",
      type: "Privilege Escalation",
      desc: "Admin role injection via /enableSecurity leads to privilege escalation.",
    },
    {
      cve: "GHSA-qh3j-mrg8-f234 / CVE-2026-35038",
      severity: "Low" as const,
      project: "Signal K Server",
      type: "Prototype Read",
      desc: "Arbitrary prototype read via the from field bypass.",
    },
    {
      cve: "GHSA-wc4h-2348-jc3p / CVE-2026-35036",
      severity: "High" as const,
      project: "Ech0",
      type: "Server-Side Request Forgery",
      desc: "Unauthenticated SSRF in the website preview feature.",
    },
    {
      cve: "GHSA-vq4q-79hh-q767 / CVE-2026-33316",
      severity: "High" as const,
      project: "Vikunja",
      type: "Account Disablement Bypass",
      desc: "Improper access control enables bypass of administrator-imposed account disablement.",
    },
    {
      cve: "GHSA-rfjg-6m84-crj2 / CVE-2026-28268",
      severity: "Critical" as const,
      project: "Vikunja",
      type: "Password Reset Token Reuse",
      desc: "Account takeover via password reset token reuse.",
    },
  ];

  return (
    <section
      id="cves"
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
            label="ZERO-DAY RESEARCH"
            title="Zero-Day Portfolio"
            sub="12 advisories credited to Vashu Vats across major open-source projects, with coordinated disclosure and patching."
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "1.25rem",
            opacity: inView ? 1 : 0,
            transition: "opacity 0.8s ease 0.2s",
          }}
        >
          {cves.map((cve) => (
            <CVECard key={`${cve.project}-${cve.type}`} {...cve} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Hall of Fame ─────────────────────────────────────────────────────────────

export function HallOfFame() {
  const [ref, inView] = useInView(0.2);
  const orgs = [
    {
      name: "NASA",
      type: "Space Agency",
      note: "Recognition for securing NASA infrastructure through responsible disclosure",
      icon: "🛸",
      color: "#4488ff",
    },
    {
      name: "NCIIPC",
      type: "National Body — India",
      note: "Acknowledged for securing critical national cyber infrastructure",
      icon: "🏛️",
      color: "#00d4ff",
    },
    {
      name: "CERT-In",
      type: "Govt. of India",
      note: "Recognition for responsible disclosure of govt. vulnerabilities",
      icon: "🛡️",
      color: "#00ff88",
    },
    {
      name: "Amazon",
      type: "Big Tech",
      note: "Acknowledged for responsible disclosure on Amazon platforms",
      icon: "📦",
      color: "#ff9500",
    },
    {
      name: "Replit",
      type: "Developer Platform",
      note: "Acknowledged for responsible disclosure on Replit-hosted applications",
      icon: "🧪",
      color: "#ff6b6b",
    },
    {
      name: "European Union",
      type: "International Body",
      note: "Recognition for disclosures affecting EU-operated systems",
      icon: "🇪🇺",
      color: "#4466ff",
    },
    {
      name: "takeUforward",
      type: "EdTech Platform",
      note: "Acknowledged for securing the takeUforward learning platform",
      icon: "📚",
      color: "#aa44ff",
    },
  ];

  return (
    <section
      id="recognition"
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
            label="RESPONSIBLE DISCLOSURE"
            title="Responsible Disclosure"
            sub="Recognized by government agencies, international organizations, and major tech companies for coordinated vulnerability disclosure."
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.25rem",
            opacity: inView ? 1 : 0,
            transition: "opacity 0.8s ease 0.2s",
          }}
        >
          {orgs.map((org) => (
            <div
              key={org.name}
              style={{
                padding: "1.5rem",
                border: `1px solid ${COLORS.border}`,
                borderRadius: 12,
                background: COLORS.bgCard,
                transition: "all 0.25s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = `${org.color}60`;
                e.currentTarget.style.boxShadow = `0 0 24px ${org.color}18`;
                e.currentTarget.style.background = COLORS.bgCardHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = COLORS.border;
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.background = COLORS.bgCard;
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>{org.icon}</div>
              <div
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: 18,
                  fontWeight: 700,
                  color: COLORS.text,
                  marginBottom: 4,
                }}
              >
                {org.name}
              </div>
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 10,
                  color: org.color,
                  marginBottom: 10,
                  letterSpacing: 1,
                }}
              >
                {org.type}
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: COLORS.textMuted,
                  lineHeight: 1.6,
                }}
              >
                {org.note}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Projects ─────────────────────────────────────────────────────────────────

function ProjectCard({
  title,
  subtitle,
  desc,
  tags,
  icon,
  gradient,
  href,
}: {
  title: string;
  subtitle: string;
  desc: string;
  tags: string[];
  icon: string;
  gradient: string;
  href: string;
}) {
  const [hover, setHover] = useState(false);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "block",
        padding: "2rem",
        border: `1px solid ${hover ? COLORS.borderHover : COLORS.border}`,
        borderRadius: 16,
        background: COLORS.bgCard,
        transition: "all 0.3s",
        position: "relative",
        overflow: "hidden",
        textDecoration: "none",
        boxShadow: hover ? `0 0 40px ${COLORS.accentGlow}` : "none",
        transform: hover ? "translateY(-2px)" : "translateY(0)",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: 200,
          height: 200,
          background: gradient,
          filter: "blur(60px)",
          opacity: hover ? 0.25 : 0.08,
          transition: "opacity 0.3s",
          pointerEvents: "none",
        }}
      />
      <div style={{ fontSize: 32, marginBottom: "1rem" }}>{icon}</div>
      <div
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: 10,
          color: COLORS.textDim,
          letterSpacing: 2,
          marginBottom: 8,
        }}
      >
        {subtitle}
      </div>
      <h3
        style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 20,
          fontWeight: 700,
          color: COLORS.text,
          marginBottom: "0.75rem",
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontSize: 14,
          color: COLORS.textMuted,
          lineHeight: 1.7,
          marginBottom: "1.25rem",
        }}
      >
        {desc}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {tags.map((tag) => (
          <span
            key={tag}
            style={{
              padding: "4px 10px",
              borderRadius: 4,
              fontSize: 11,
              fontFamily: "'Space Mono', monospace",
              background: COLORS.accentGlow2,
              color: COLORS.accentDim,
              border: `1px solid ${COLORS.border}`,
            }}
          >
            {tag}
          </span>
        ))}
      </div>
    </a>
  );
}

export function Projects() {
  const [ref, inView] = useInView(0.1);
  const projects = [
    {
      title: "DevSecOps Pipeline",
      subtitle: "CI/CD SECURITY AUTOMATION",
      desc: "Jenkins CI/CD pipeline for vulnerable apps integrating SAST (SonarQube), SCA (Dependency Check), and Trivy. Automated vulnerability detection in the SDLC with AWS EKS deployment and full observability via Prometheus & Grafana.",
      tags: [
        "AWS",
        "Docker",
        "Kubernetes",
        "SonarQube",
        "Jenkins",
        "Trivy",
        "Prometheus",
      ],
      icon: "⚙️",
      gradient: "radial-gradient(circle, #00d4ff, transparent)",
      href: "https://github.com/VashuVats/DevSecOps",
    },
    {
      title: "SOAR Home Lab",
      subtitle: "SOC AUTOMATION PLATFORM",
      desc: "Hybrid SOC pipeline using Sysmon telemetry from Windows 11 and Wazuh SIEM on AWS EC2 for real-time threat detection. Automated SOAR workflows in n8n enriching alerts with VirusTotal and generating TheHive incidents.",
      tags: [
        "Wazuh",
        "TheHive",
        "n8n",
        "AWS EC2",
        "Sysmon",
        "VirusTotal",
        "SIEM",
      ],
      icon: "🔬",
      gradient: "radial-gradient(circle, #00ff88, transparent)",
      href: "https://github.com/VashuVats/DevSecOps",
    },
    {
      title: "RansomSim C2",
      subtitle: "SIMULATION CONTROL PLANE",
      desc: "Educational ransomware simulation workspace with a Node.js backend and React dashboard for controlled security training, response workflows, and telemetry review.",
      tags: ["Python", "React", "Node.js", "PostgreSQL", "C2 Dashboard"],
      icon: "💀",
      gradient: "radial-gradient(circle, #ff3366, transparent)",
      href: "https://github.com/VashuVats/RansomSim_C2",
    },
    {
      title: "NetScan AI",
      subtitle: "NETWORK ANOMALY ANALYSIS",
      desc: "Nmap and ML-based network analysis platform that captures traffic, converts PCAP to Zeek logs, scores features, and generates security summaries and downloads.",
      tags: [
        "Nmap",
        "MERN",
        "Scikit-learn",
        "Flask",
        "Gemini AI",
        "Zeek",
        "tcpdump",
      ],
      icon: "🤖",
      gradient: "radial-gradient(circle, #aa44ff, transparent)",
      href: "https://github.com/VashuVats/NetAnomaly_NmapScan_Aiml",
    },
    {
      title: "TrustAudit",
      subtitle: "SUPPLY CHAIN SECURITY SCANNER",
      desc: "Authorised defensive scanner for dangling trust and abandoned external references across CI/CD, containers, packages, infrastructure, AI/ML, webhooks, and developer tooling.",
      tags: [
        "Python",
        "Supply Chain",
        "CI/CD",
        "Infrastructure",
        "AI/ML",
        "Webhooks",
      ],
      icon: "🔎",
      gradient: "radial-gradient(circle, #00d4ff, transparent)",
      href: "https://github.com/VashuVats/TrustAudit",
    },
    {
      title: "PrivProxy",
      subtitle: "TOR + PRIVACY TOOLING",
      desc: "Kali Linux privacy toolkit that combines MAC randomization with Tor routing, LD_PRELOAD wrappers, and native setup scripts for anonymous testing workflows.",
      tags: ["C", "Bash", "Tor", "LD_PRELOAD", "Kali Linux", "Privacy"],
      icon: "🛡️",
      gradient: "radial-gradient(circle, #ff9500, transparent)",
      href: "https://github.com/VashuVats/PrivProxy",
    },
  ];

  return (
    <section
      id="projects"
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
            label="PROJECTS"
            title="Security Systems"
            sub="From offensive simulation to defensive automation — real-world security engineering."
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "1.5rem",
            opacity: inView ? 1 : 0,
            transition: "opacity 0.8s ease 0.2s",
          }}
        >
          {projects.map((project) => (
            <ProjectCard key={project.title} {...project} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Writing ─────────────────────────────────────────────────────────────────

export function Writing() {
  const [ref, inView] = useInView(0.2);
  const articles = [
    {
      title:
        "Breaking the Sandbox Boundary: Writing to Replit's External Supervisor Config From Unprivileged User Code",
      platform: "Medium",
      tag: "Replit",
      href: "https://medium.com/@vashuvats/breaking-the-sandbox-boundary-writing-to-replits-external-supervisor-config-from-unprivileged-2b6879f42914",
    },
    {
      title:
        "The Admin Door That Never Closes: Privilege Escalation in a SignalK Server",
      platform: "Medium",
      tag: "Privilege Escalation",
      href: "https://medium.com/@vashuvats/the-admin-door-that-never-closes-privilege-escalation-in-a-boats-server-591fbc1c59db",
    },
    {
      title: "How admin disabled me but i just… came back | CVE-2026–33316",
      platform: "Medium",
      tag: "CVE-2026-33316",
      href: "https://medium.com/@vashuvats/how-admin-disabled-me-but-i-just-came-back-cve-2026-33316-b27a28bdbb38",
    },
    {
      title: "React2Shell(CVE-2025–55182): A Technical Deep Dive",
      platform: "MeetCyber on Medium",
      tag: "React / RSC",
      href: "https://meetcyber.net/react2shell-cve-2025-55182-a-technical-deep-dive-da81ab27e99f",
    },
    {
      title: "Cybersecurity Home Lab Project",
      platform: "Medium",
      tag: "Home Lab",
      href: "https://medium.com/@vashuvats/cybersecurity-home-lab-project-1955185b002e",
    },
    {
      title: "BankSmarter — CTF Walkthrough",
      platform: "Medium",
      tag: "CTF Walkthrough",
      href: "https://medium.com/@vashuvats/banksmarter-ctf-walkthrough-6f5e0d866452",
    },
    {
      title:
        "Sensitive Information Disclosure via NTLM Authentication on Public-Facing IIS Server",
      platform: "Medium",
      tag: "NTLM Info Leak",
      href: "https://medium.com/@vashuvats/sensitive-information-disclosure-via-ntlm-authentication-on-public-facing-iis-server-b13d0c5f1f3a",
    },
    {
      title:
        "The Art of Crafting Malicious URLs: IDOR Meets Email Verification Bypass",
      platform: "Medium",
      tag: "IDOR",
      href: "https://medium.com/@vashuvats/the-art-of-crafting-malicious-urls-idor-meets-email-verification-bypass-9104fce05a1e",
    },
    {
      title: "Exploiting Security Misconfiguration to Gain Full Account Takeover",
      platform: "Medium",
      tag: "Account Takeover",
      href: "https://medium.com/@vashuvats/exploiting-security-misconfiguration-to-gain-full-account-takeover-eb7a3da01f14",
    },
  ];

  const inspirations = [
    {
      label: "The Hacker's Manifesto",
      href: "https://phrack.org/issues/7/3",
      subtitle: "Phrack 7, Article 3",
    },
    {
      label: "The Hacker's Renaissance",
      href: "https://phrack.org/issues/72/19",
      subtitle: "Phrack 72, Article 19",
    },
  ];

  return (
    <section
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
            label="TECHNICAL WRITING"
            title="Published Research"
            sub="Cybersecurity articles and research write-ups on Medium, covering offensive techniques, defensive architectures, and security tooling."
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.25rem",
            opacity: inView ? 1 : 0,
            transition: "opacity 0.8s ease 0.2s",
          }}
        >
          {articles.map((article) => (
            <a
              key={article.title}
              href={article.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "block",
                padding: "1.5rem",
                border: `1px solid ${COLORS.border}`,
                borderRadius: 12,
                background: COLORS.bgCard,
                transition: "all 0.25s",
                cursor: "pointer",
                textDecoration: "none",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = COLORS.borderHover;
                e.currentTarget.style.background = COLORS.bgCardHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = COLORS.border;
                e.currentTarget.style.background = COLORS.bgCard;
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 12,
                  gap: 10,
                }}
              >
                <span
                  style={{
                    padding: "3px 10px",
                    borderRadius: 4,
                    fontSize: 10,
                    fontFamily: "'Space Mono', monospace",
                    background: COLORS.accentGlow2,
                    color: COLORS.accent,
                    border: `1px solid ${COLORS.border}`,
                  }}
                >
                  {article.tag}
                </span>
                <span
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 10,
                    color: COLORS.textDim,
                  }}
                >
                  {article.platform}
                </span>
              </div>
              <h4
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: 15,
                  fontWeight: 600,
                  color: COLORS.text,
                  lineHeight: 1.5,
                  marginBottom: 8,
                }}
              >
                {article.title}
              </h4>
            </a>
          ))}
        </div>
        <div
          style={{
            marginTop: "2.5rem",
            opacity: inView ? 1 : 0,
            transform: inView ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.6s ease 0.25s",
          }}
        >
          <div
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 11,
              color: COLORS.textDim,
              letterSpacing: 2,
              marginBottom: "1rem",
            }}
          >
            INSPIRATION
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1rem",
            }}
          >
            {inspirations.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block",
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
                <div
                  style={{
                    fontFamily: "'Syne', sans-serif",
                    fontSize: 16,
                    fontWeight: 700,
                    color: COLORS.text,
                    marginBottom: 6,
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 10,
                    color: COLORS.textDim,
                    letterSpacing: 1,
                  }}
                >
                  {item.subtitle}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
