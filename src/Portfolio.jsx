import { useState, useEffect, useRef, useCallback } from "react";

// ─── UTILITY: Intersection Observer Hook ───
function useInView(options = {}) {
  const [isInView, setIsInView] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setIsInView(true); obs.unobserve(el); } },
      { threshold: 0.15, ...options }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, isInView];
}

// ─── UTILITY: Stagger children animation ───
function StaggerReveal({ children, isVisible, baseDelay = 0, stagger = 0.1, className = "" }) {
  return (
    <div className={className}>
      {Array.isArray(children)
        ? children.map((child, i) => (
            <div
              key={i}
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(40px)",
                transition: `opacity 0.7s cubic-bezier(0.16,1,0.3,1) ${baseDelay + i * stagger}s, transform 0.7s cubic-bezier(0.16,1,0.3,1) ${baseDelay + i * stagger}s`,
              }}
            >
              {child}
            </div>
          ))
        : <div style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(40px)",
            transition: `opacity 0.7s cubic-bezier(0.16,1,0.3,1) ${baseDelay}s, transform 0.7s cubic-bezier(0.16,1,0.3,1) ${baseDelay}s`,
          }}>{children}</div>
      }
    </div>
  );
}

// ─── MAGNETIC BUTTON ───
function MagneticButton({ children, href, onClick, style = {}, className = "" }) {
  const btnRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const isInternalAnchor = Boolean(href && href.startsWith("#"));
  const handleMove = (e) => {
    const rect = btnRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setOffset({ x: (e.clientX - cx) * 0.25, y: (e.clientY - cy) * 0.25 });
  };
  const handleLeave = () => setOffset({ x: 0, y: 0 });
  const handleClick = (e) => {
    if (isInternalAnchor) {
      e.preventDefault();
      const id = href.slice(1);
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    onClick?.(e);
  };
  const Tag = href ? "a" : "button";
  return (
    <Tag
      ref={btnRef}
      href={href}
      onClick={handleClick}
      target={href && !isInternalAnchor ? "_blank" : undefined}
      rel={href && !isInternalAnchor ? "noopener noreferrer" : undefined}
      className={`magnetic-btn ${className}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        ...style,
        transform: `translate(${offset.x}px, ${offset.y}px)`,
        transition: "transform 0.35s cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      {children}
    </Tag>
  );
}

// ─── ANIMATED TEXT (split by word) ───
function AnimatedText({ text, isVisible, delay = 0, tag: Tag = "span", className = "" }) {
  const words = text.split(" ");
  return (
    <Tag className={className} style={{ display: "flex", flexWrap: "wrap", gap: "0 0.3em", overflow: "hidden" }}>
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0) rotateX(0)" : "translateY(100%) rotateX(-80deg)",
            transition: `all 0.65s cubic-bezier(0.16,1,0.3,1) ${delay + i * 0.04}s`,
            transformOrigin: "bottom",
          }}
        >
          {w}
        </span>
      ))}
    </Tag>
  );
}

// ─── SKILL BADGE ───
function SkillBadge({ name, delay, isVisible }) {
  return (
    <span
      className="skill-badge"
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "scale(1) translateY(0)" : "scale(0.7) translateY(20px)",
        transition: `all 0.5s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
      }}
    >
      {name}
    </span>
  );
}

// ─── TIMELINE CARD ───
function TimelineCard({ role, company, location, period, bullets, stack, isRight, isVisible, delay }) {
  return (
    <div
      className={`timeline-card ${isRight ? "right" : "left"}`}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateX(0)" : `translateX(${isRight ? 60 : -60}px)`,
        transition: `all 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
      }}
    >
      <div className="timeline-period">{period}</div>
      <h3 className="timeline-role">{role}</h3>
      <p className="timeline-company">{company} · {location}</p>
      <ul className="timeline-bullets">
        {bullets.map((b, i) => <li key={i}>{b}</li>)}
      </ul>
      <div className="timeline-stack">
        {stack.map((s, i) => <span key={i} className="stack-tag">{s}</span>)}
      </div>
    </div>
  );
}

// ─── PROJECT CARD ───
function ProjectCard({ title, description, stack, impact, index, isVisible }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className={`project-card ${hovered ? "hovered" : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0) scale(1)" : "translateY(60px) scale(0.95)",
        transition: `opacity 0.7s cubic-bezier(0.16,1,0.3,1) ${0.15 * index}s, transform 0.7s cubic-bezier(0.16,1,0.3,1) ${0.15 * index}s`,
      }}
    >
      <div className="project-number">0{index + 1}</div>
      <h3 className="project-title">{title}</h3>
      <p className="project-desc">{description}</p>
      {impact && <div className="project-impact">{impact}</div>}
      <div className="project-stack">
        {stack.map((s, i) => <span key={i}>{s}</span>)}
      </div>
      <div className="project-hover-line" />
    </div>
  );
}

// ─── NAV ───
function Nav({ activeSection }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  const links = ["About", "Skills", "Experience", "Projects", "Education", "Contact"];
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };
  return (
    <nav className={`nav ${scrolled ? "scrolled" : ""}`}>
      <div className="nav-inner">
        <button className="nav-logo" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <span className="logo-bracket">&lt;</span>CHSSSP<span className="logo-bracket">/&gt;</span>
        </button>
        <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
          <span className={`hamburger ${menuOpen ? "open" : ""}`} />
        </button>
        <ul className={`nav-links ${menuOpen ? "open" : ""}`}>
          {links.map((l) => (
            <li key={l}>
              <button
                className={`nav-link ${activeSection === l.toLowerCase() ? "active" : ""}`}
                onClick={() => scrollTo(l.toLowerCase())}
              >
                {l}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

// ─── PARTICLE FIELD (canvas background) ───
function ParticleField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let w, h, particles, raf;
    const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5, a: Math.random() * 0.4 + 0.1,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(110,200,255,${p.a})`;
        ctx.fill();
      }
      // draw lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(110,200,255,${0.06 * (1 - dist / 150)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} className="particle-canvas" />;
}

// ─── SECTION WRAPPER ───
function Section({ id, children, className = "" }) {
  return (
    <section id={id} className={`section ${className}`}>
      <div className="section-inner">{children}</div>
    </section>
  );
}

function SectionTitle({ title, subtitle, isVisible }) {
  return (
    <div className="section-header">
      <AnimatedText text={title} isVisible={isVisible} tag="h2" className="section-title" />
      {subtitle && (
        <p className="section-subtitle" style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? "translateY(0)" : "translateY(20px)",
          transition: "all 0.7s cubic-bezier(0.16,1,0.3,1) 0.3s",
        }}>
          {subtitle}
        </p>
      )}
      <div className="section-line" style={{
        transform: isVisible ? "scaleX(1)" : "scaleX(0)",
        transition: "transform 0.8s cubic-bezier(0.16,1,0.3,1) 0.4s",
      }} />
    </div>
  );
}

// ════════════════════════════════════════════════════════
// ─── MAIN APP ─────────────────────────────────────────
// ════════════════════════════════════════════════════════
export default function Portfolio() {
  const [loaded, setLoaded] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => { setTimeout(() => setLoaded(true), 300); }, []);

  // Track active section
  useEffect(() => {
    const sections = ["hero", "about", "skills", "experience", "projects", "education", "contact"];
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id); });
      },
      { threshold: 0.3 }
    );
    sections.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  // Section refs
  const [aboutRef, aboutVis] = useInView();
  const [skillsRef, skillsVis] = useInView();
  const [expRef, expVis] = useInView();
  const [projRef, projVis] = useInView();
  const [eduRef, eduVis] = useInView();
  const [contactRef, contactVis] = useInView();

  // ─── DATA ───
  const skillGroups = [
    { label: "Languages", items: ["Java 8/11/17", "TypeScript", "JavaScript ES6+", "Python", "SQL", "PL/SQL"] },
    { label: "Backend", items: ["Spring Boot", "Spring MVC", "Spring Security", "Hibernate", "Node.js", "Express.js"] },
    { label: "Frontend", items: ["React.js", "Angular", "HTML5", "CSS3", "Material UI", "Bootstrap"] },
    { label: "Cloud & DevOps", items: ["AWS (EC2, S3, Lambda, ECS)", "Docker", "Kubernetes", "Terraform", "Jenkins", "GitHub Actions"] },
    { label: "Data", items: ["PostgreSQL", "Oracle", "MySQL", "MongoDB", "Redis", "Apache Kafka"] },
    { label: "AI / GenAI", items: ["RAG", "LLM Integration", "LangChain", "LangGraph", "Vector Search", "Embeddings"] },
  ];

  const experiences = [
    {
      role: "Software Engineer",
      company: "Verizon",
      location: "Texas, USA",
      period: "Sep 2024 — Present",
      bullets: [
        "Architected a journey orchestration layer handling millions of daily customer interactions across onboarding, upgrades, and trade-ins.",
        "Built React.js observability dashboards that cut operational incidents and support follow-ups by ~25%.",
        "Optimized SQL schemas for the \"Case as a Data Product\" initiative, boosting query performance by 40%.",
        "Designed a RAG-powered support system using LangChain/LangGraph, automating knowledge-driven responses.",
        "Automated infrastructure provisioning with Terraform, reducing environment setup from days to hours.",
      ],
      stack: ["Java 17", "Spring Boot", "React.js", "AWS", "Kafka", "Terraform", "LangChain"],
    },
    {
      role: "Programmer Analyst",
      company: "Cognizant Technology Solutions",
      location: "India",
      period: "Dec 2020 — Jun 2022",
      bullets: [
        "Automated insurance workflows (policy issuance, renewals, claims), reducing manual effort by 40%.",
        "Developed Angular front-end modules that cut data entry errors by 25%.",
        "Optimized Oracle PL/SQL procedures, reducing batch processing times by 30%.",
        "Achieved 85% test coverage with JUnit/Mockito, preventing post-deployment defects.",
        "Delivered high-priority modules two sprints ahead of schedule in Agile environment.",
      ],
      stack: ["Java 8", "Spring MVC", "Angular 10", "Oracle 12c", "Hibernate", "JUnit"],
    },
  ];

  const projects = [
    {
      title: "Journey Orchestration Platform",
      description: "Enterprise-scale microservices platform orchestrating millions of real-time customer journeys at Verizon — onboarding, upgrades, device trade-ins — with event-driven architecture and intelligent routing.",
      stack: ["Java 17", "Spring Boot", "Kafka", "AWS ECS/EKS", "React.js"],
      impact: "Millions of daily API calls · 25% fewer support incidents",
    },
    {
      title: "RAG-Powered Customer Support",
      description: "Designed a Retrieval-Augmented Generation solution integrated into microservices, automating knowledge-driven customer support responses using vector search and LLM orchestration.",
      stack: ["LangChain", "LangGraph", "Spring Boot", "Vector Search", "Python"],
      impact: "Reduced manual support intervention significantly",
    },
    {
      title: "Insurance Policy Automation Suite",
      description: "End-to-end insurance lifecycle automation — policy issuance, renewals, claims processing — with role-based access, real-time premium calculations, and third-party payment integrations.",
      stack: ["Java 8", "Spring MVC", "Angular 10", "Oracle 12c", "REST APIs"],
      impact: "40% less manual effort · 30% faster batch processing",
    },
    {
      title: "Real-Time Observability Dashboard",
      description: "Interactive React.js dashboards visualizing journey progression, API failures, and performance metrics in real time with reusable hooks and component architecture.",
      stack: ["React.js", "TypeScript", "WebSocket", "Chart Libraries", "AWS"],
      impact: "~25% reduction in operational incidents",
    },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&family=Sora:wght@300;400;500;600;700;800&display=swap');

        :root {
          --bg: #0a0a0f;
          --bg2: #0f0f18;
          --bg3: #14141f;
          --surface: #1a1a2e;
          --surface2: #20203a;
          --border: rgba(255,255,255,0.06);
          --text: #e8e8f0;
          --text2: #9898b0;
          --text3: #6868820;
          --accent: #6ec8ff;
          --accent2: #a78bfa;
          --accent3: #f472b6;
          --gradient: linear-gradient(135deg, #6ec8ff, #a78bfa, #f472b6);
          --glow: 0 0 40px rgba(110,200,255,0.15);
          --ease: cubic-bezier(0.16,1,0.3,1);
          --font: 'Sora', sans-serif;
          --mono: 'JetBrains Mono', monospace;
          --display: 'Outfit', sans-serif;
        }

        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { background: var(--bg); color: var(--text); font-family: var(--font); overflow-x: hidden; -webkit-font-smoothing: antialiased; }

        ::selection { background: rgba(110,200,255,0.3); color: #fff; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: var(--bg); }
        ::-webkit-scrollbar-thumb { background: var(--surface2); border-radius: 3px; }

        /* ── LOADER ── */
        .loader-overlay {
          position: fixed; inset: 0; z-index: 9999; background: var(--bg);
          display: flex; align-items: center; justify-content: center;
          opacity: 1; pointer-events: all;
          transition: opacity 0.8s ease 0.5s, visibility 0.8s ease 0.5s;
        }
        .loader-overlay.done { opacity: 0; pointer-events: none; visibility: hidden; }
        .loader-text {
          font-family: var(--display); font-size: clamp(2rem, 6vw, 4rem); font-weight: 800;
          background: var(--gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          animation: loaderPulse 1.2s ease-in-out infinite;
        }
        @keyframes loaderPulse { 0%,100% { opacity: 0.4; transform: scale(0.97); } 50% { opacity: 1; transform: scale(1); } }

        /* ── NAV ── */
        .nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          padding: 1.2rem 2rem;
          transition: all 0.4s ease;
        }
        .nav.scrolled { background: rgba(10,10,15,0.85); backdrop-filter: blur(20px); border-bottom: 1px solid var(--border); padding: 0.8rem 2rem; }
        .nav-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; }
        .nav-logo {
          background: none; border: none; color: var(--text); cursor: pointer;
          font-family: var(--mono); font-size: 1.2rem; font-weight: 600;
        }
        .logo-bracket { color: var(--accent); }
        .nav-links {
          display: flex; gap: 0.5rem; list-style: none;
        }
        .nav-link {
          background: none; border: none; color: var(--text2); cursor: pointer;
          font-family: var(--font); font-size: 0.85rem; font-weight: 400;
          padding: 0.5rem 1rem; border-radius: 8px; position: relative;
          transition: color 0.3s, background 0.3s;
        }
        .nav-link:hover, .nav-link.active { color: var(--accent); background: rgba(110,200,255,0.06); }
        .mobile-menu-btn { display: none; background: none; border: none; cursor: pointer; width: 30px; height: 24px; position: relative; }
        .hamburger, .hamburger::before, .hamburger::after {
          display: block; position: absolute; width: 24px; height: 2px; background: var(--text);
          transition: all 0.3s ease; border-radius: 2px;
        }
        .hamburger { top: 11px; }
        .hamburger::before { content: ''; top: -7px; }
        .hamburger::after { content: ''; top: 7px; }
        .hamburger.open { background: transparent; }
        .hamburger.open::before { transform: rotate(45deg); top: 0; }
        .hamburger.open::after { transform: rotate(-45deg); top: 0; }

        @media (max-width: 768px) {
          .mobile-menu-btn { display: block; }
          .nav-links {
            position: absolute; top: 100%; left: 0; right: 0;
            flex-direction: column; padding: 1rem 2rem 2rem;
            background: rgba(10,10,15,0.95); backdrop-filter: blur(20px);
            border-bottom: 1px solid var(--border);
            transform: translateY(-10px); opacity: 0; pointer-events: none;
            transition: all 0.3s ease;
          }
          .nav-links.open { transform: translateY(0); opacity: 1; pointer-events: all; }
        }

        /* ── PARTICLE CANVAS ── */
        .particle-canvas { position: absolute; inset: 0; z-index: 0; pointer-events: none; opacity: 0.6; }

        /* ── SECTIONS ── */
        .section { position: relative; padding: 8rem 2rem; }
        .section-inner { max-width: 1100px; margin: 0 auto; }
        .section-header { margin-bottom: 4rem; }
        .section-title {
          font-family: var(--display); font-size: clamp(2rem, 4.5vw, 3.2rem);
          font-weight: 800; letter-spacing: -0.03em; color: var(--text);
        }
        .section-subtitle {
          color: var(--text2); font-size: 1.05rem; margin-top: 1rem; max-width: 600px;
          line-height: 1.7;
        }
        .section-line {
          width: 60px; height: 3px; margin-top: 1.5rem; border-radius: 2px;
          background: var(--gradient); transform-origin: left;
        }

        /* ── HERO ── */
        .hero {
          min-height: 100vh; display: flex; align-items: center; justify-content: center;
          position: relative; overflow: hidden; padding-top: 6rem;
        }
        .hero-bg-glow {
          position: absolute; width: 600px; height: 600px; border-radius: 50%;
          background: radial-gradient(circle, rgba(110,200,255,0.08) 0%, rgba(167,139,250,0.04) 50%, transparent 70%);
          top: 50%; left: 50%; transform: translate(-50%, -50%);
          animation: glowDrift 8s ease-in-out infinite;
        }
        @keyframes glowDrift {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-45%, -55%) scale(1.1); }
        }
        .hero-content { position: relative; z-index: 1; text-align: center; max-width: 900px; }
        .hero-tag {
          display: inline-block; font-family: var(--mono); font-size: 0.8rem; color: var(--accent);
          padding: 0.5rem 1.2rem; border: 1px solid rgba(110,200,255,0.2); border-radius: 999px;
          margin-bottom: 2rem; letter-spacing: 0.1em; text-transform: uppercase;
          background: rgba(110,200,255,0.04);
        }
        .hero-name {
          font-family: var(--display); font-size: clamp(2.8rem, 8vw, 5.5rem);
          font-weight: 900; letter-spacing: -0.04em; line-height: 1.05;
          background: linear-gradient(135deg, #fff 0%, #c8c8e0 50%, #6ec8ff 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .hero-role {
          font-family: var(--display); font-size: clamp(1.1rem, 3vw, 1.8rem);
          font-weight: 400; color: var(--text2); margin-top: 1rem;
        }
        .hero-role .accent-word { color: var(--accent); font-weight: 600; -webkit-text-fill-color: unset; }
        .hero-desc {
          font-size: 1.05rem; color: var(--text2); margin-top: 1.5rem; max-width: 620px;
          margin-left: auto; margin-right: auto; line-height: 1.75;
        }
        .hero-cta { display: flex; gap: 1rem; justify-content: center; margin-top: 2.5rem; flex-wrap: wrap; }
        .magnetic-btn {
          display: inline-flex; align-items: center; gap: 0.5rem;
          padding: 0.85rem 2rem; border-radius: 12px; font-family: var(--font);
          font-size: 0.9rem; font-weight: 500; text-decoration: none; border: none;
          cursor: pointer; position: relative; overflow: hidden;
          transition: transform 0.35s var(--ease), box-shadow 0.35s ease;
        }
        .btn-primary {
          background: var(--gradient); color: #0a0a0f;
        }
        .btn-primary:hover { box-shadow: 0 8px 30px rgba(110,200,255,0.25); }
        .btn-secondary {
          background: transparent; color: var(--text); border: 1px solid var(--border);
        }
        .btn-secondary:hover { border-color: var(--accent); color: var(--accent); box-shadow: 0 8px 30px rgba(110,200,255,0.08); }
        .hero-scroll-indicator {
          position: absolute; bottom: 2rem; left: 50%; transform: translateX(-50%);
          display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
          color: var(--text2); font-size: 0.7rem; letter-spacing: 0.15em; text-transform: uppercase;
          font-family: var(--mono); animation: scrollBounce 2s ease-in-out infinite;
        }
        .scroll-line { width: 1px; height: 30px; background: linear-gradient(to bottom, var(--accent), transparent); }
        @keyframes scrollBounce { 0%, 100% { transform: translateX(-50%) translateY(0); } 50% { transform: translateX(-50%) translateY(8px); } }

        /* ── ABOUT ── */
        .about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; }
        .about-text p { color: var(--text2); line-height: 1.85; margin-bottom: 1.2rem; font-size: 1.02rem; }
        .about-text strong { color: var(--text); font-weight: 600; }
        .about-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .stat-card {
          background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
          padding: 1.8rem; text-align: center;
          transition: border-color 0.3s ease, transform 0.3s var(--ease);
        }
        .stat-card:hover { border-color: rgba(110,200,255,0.2); transform: translateY(-4px); }
        .stat-number {
          font-family: var(--display); font-size: 2.5rem; font-weight: 800;
          background: var(--gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .stat-label { color: var(--text2); font-size: 0.8rem; margin-top: 0.3rem; letter-spacing: 0.04em; }
        @media (max-width: 768px) { .about-grid { grid-template-columns: 1fr; gap: 2.5rem; } }

        /* ── SKILLS ── */
        .skills-section { background: var(--bg2); }
        .skill-group { margin-bottom: 2.5rem; }
        .skill-group-label {
          font-family: var(--mono); font-size: 0.75rem; color: var(--accent);
          text-transform: uppercase; letter-spacing: 0.15em; margin-bottom: 1rem;
        }
        .skill-group-items { display: flex; flex-wrap: wrap; gap: 0.6rem; }
        .skill-badge {
          display: inline-block; padding: 0.55rem 1.1rem; border-radius: 10px;
          background: var(--surface); border: 1px solid var(--border);
          color: var(--text); font-size: 0.82rem; font-weight: 400;
          transition: all 0.3s ease; cursor: default;
        }
        .skill-badge:hover {
          border-color: var(--accent); color: var(--accent);
          box-shadow: 0 4px 20px rgba(110,200,255,0.08);
          transform: translateY(-2px);
        }

        /* ── EXPERIENCE ── */
        .timeline { position: relative; padding-left: 2rem; }
        .timeline::before {
          content: ''; position: absolute; left: 0; top: 0; bottom: 0;
          width: 2px; background: linear-gradient(to bottom, var(--accent), var(--accent2), transparent);
        }
        .timeline-card {
          position: relative; margin-bottom: 3rem; padding-left: 2rem;
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 16px; padding: 2rem 2rem 2rem 2.5rem;
          transition: border-color 0.3s ease;
        }
        .timeline-card:hover { border-color: rgba(110,200,255,0.15); }
        .timeline-card::before {
          content: ''; position: absolute; left: -2.55rem; top: 2.2rem;
          width: 10px; height: 10px; border-radius: 50%;
          background: var(--accent); box-shadow: 0 0 12px rgba(110,200,255,0.4);
        }
        .timeline-period {
          font-family: var(--mono); font-size: 0.75rem; color: var(--accent);
          margin-bottom: 0.5rem; letter-spacing: 0.05em;
        }
        .timeline-role { font-family: var(--display); font-size: 1.4rem; font-weight: 700; color: var(--text); }
        .timeline-company { color: var(--text2); font-size: 0.9rem; margin-top: 0.2rem; margin-bottom: 1rem; }
        .timeline-bullets { list-style: none; margin-bottom: 1.2rem; }
        .timeline-bullets li {
          color: var(--text2); font-size: 0.88rem; line-height: 1.7;
          padding-left: 1.2rem; position: relative; margin-bottom: 0.5rem;
        }
        .timeline-bullets li::before {
          content: '▸'; position: absolute; left: 0; color: var(--accent); font-size: 0.8rem;
        }
        .timeline-stack { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .stack-tag {
          padding: 0.3rem 0.7rem; border-radius: 6px; font-size: 0.7rem;
          font-family: var(--mono); background: rgba(110,200,255,0.08);
          color: var(--accent); border: 1px solid rgba(110,200,255,0.12);
        }

        /* ── PROJECTS ── */
        .projects-section { background: var(--bg2); }
        .projects-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .project-card {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 20px; padding: 2.2rem; position: relative; overflow: hidden;
          transition: all 0.4s var(--ease); cursor: default;
        }
        .project-card:hover {
          border-color: rgba(110,200,255,0.2); transform: translateY(-6px);
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        .project-number {
          font-family: var(--display); font-size: 4rem; font-weight: 900;
          color: rgba(110,200,255,0.06); position: absolute; top: -8px; right: 16px;
          transition: color 0.4s ease;
        }
        .project-card:hover .project-number { color: rgba(110,200,255,0.12); }
        .project-title { font-family: var(--display); font-size: 1.3rem; font-weight: 700; margin-bottom: 0.8rem; color: var(--text); }
        .project-desc { color: var(--text2); font-size: 0.88rem; line-height: 1.7; margin-bottom: 1rem; }
        .project-impact {
          display: inline-block; font-family: var(--mono); font-size: 0.72rem;
          color: var(--accent); padding: 0.4rem 0.9rem; border-radius: 8px;
          background: rgba(110,200,255,0.06); border: 1px solid rgba(110,200,255,0.1);
          margin-bottom: 1rem;
        }
        .project-stack { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .project-stack span {
          font-size: 0.7rem; font-family: var(--mono); color: var(--text2);
          padding: 0.25rem 0.6rem; background: var(--bg); border-radius: 6px;
        }
        .project-hover-line {
          position: absolute; bottom: 0; left: 0; right: 0; height: 2px;
          background: var(--gradient); transform: scaleX(0); transform-origin: left;
          transition: transform 0.5s var(--ease);
        }
        .project-card:hover .project-hover-line { transform: scaleX(1); }
        @media (max-width: 768px) { .projects-grid { grid-template-columns: 1fr; } }

        /* ── EDUCATION ── */
        .edu-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .edu-card {
          background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
          padding: 2rem; transition: all 0.3s var(--ease);
        }
        .edu-card:hover { border-color: rgba(110,200,255,0.15); transform: translateY(-3px); }
        .edu-degree {
          font-family: var(--display); font-size: 1.15rem; font-weight: 700;
          color: var(--text); margin-bottom: 0.4rem;
        }
        .edu-school { color: var(--accent); font-size: 0.9rem; margin-bottom: 0.2rem; }
        .edu-location { color: var(--text2); font-size: 0.8rem; }
        @media (max-width: 768px) { .edu-cards { grid-template-columns: 1fr; } }

        /* ── CONTACT ── */
        .contact-section { background: var(--bg2); }
        .contact-wrapper { text-align: center; }
        .contact-big-text {
          font-family: var(--display); font-size: clamp(2rem, 6vw, 4rem);
          font-weight: 900; letter-spacing: -0.03em; line-height: 1.15;
          margin-bottom: 1.2rem;
          background: var(--gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .contact-sub { color: var(--text2); font-size: 1.05rem; margin-bottom: 2.5rem; max-width: 500px; margin-left: auto; margin-right: auto; line-height: 1.7; }
        .contact-links { display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap; }
        .contact-link {
          display: inline-flex; align-items: center; gap: 0.6rem;
          padding: 0.8rem 1.6rem; border-radius: 12px; text-decoration: none;
          color: var(--text); border: 1px solid var(--border); font-size: 0.9rem;
          transition: all 0.3s ease; font-family: var(--font);
        }
        .contact-link:hover { border-color: var(--accent); color: var(--accent); box-shadow: 0 8px 30px rgba(110,200,255,0.08); transform: translateY(-2px); }

        /* ── FOOTER ── */
        .footer {
          text-align: center; padding: 3rem 2rem; color: var(--text2);
          font-size: 0.8rem; border-top: 1px solid var(--border);
        }
        .footer span { color: var(--accent); }

        /* ── RESPONSIVE ── */
        @media (max-width: 640px) {
          .section { padding: 5rem 1.2rem; }
          .hero { padding-top: 4rem; }
          .about-stats { grid-template-columns: 1fr 1fr; gap: 1rem; }
        }
      `}</style>

      {/* LOADER */}
      <div className={`loader-overlay ${loaded ? "done" : ""}`}>
        <div className="loader-text">CHSSSP</div>
      </div>

      <Nav activeSection={activeSection} />

      {/* ═══ HERO ═══ */}
      <section id="hero" className="hero">
        <ParticleField />
        <div className="hero-bg-glow" />
        <div className="hero-content" style={{ opacity: loaded ? 1 : 0, transition: "opacity 1s ease 0.6s" }}>
          <div
            className="hero-tag"
            style={{
              opacity: loaded ? 1 : 0,
              transform: loaded ? "translateY(0)" : "translateY(20px)",
              transition: "all 0.7s var(--ease) 0.8s",
            }}
          >
            Full Stack Engineer · Cloud Native · AI/GenAI
          </div>
          <div
            style={{
              opacity: loaded ? 1 : 0,
              transform: loaded ? "translateY(0)" : "translateY(40px)",
              transition: "all 0.8s var(--ease) 1s",
            }}
          >
            <h1 className="hero-name">Sai Surya Siva Prasanth</h1>
          </div>
          <div
            className="hero-role"
            style={{
              opacity: loaded ? 1 : 0,
              transform: loaded ? "translateY(0)" : "translateY(30px)",
              transition: "all 0.7s var(--ease) 1.2s",
            }}
          >
            Building <span className="accent-word">scalable systems</span> that power millions
          </div>
          <p
            className="hero-desc"
            style={{
              opacity: loaded ? 1 : 0,
              transform: loaded ? "translateY(0)" : "translateY(20px)",
              transition: "all 0.7s var(--ease) 1.4s",
            }}
          >
            Java Full Stack Developer with 3+ years crafting enterprise-grade platforms,
            cloud-native microservices, and AI-powered solutions. Currently engineering
            customer journey systems at Verizon.
          </p>
          <div
            className="hero-cta"
            style={{
              opacity: loaded ? 1 : 0,
              transform: loaded ? "translateY(0)" : "translateY(20px)",
              transition: "all 0.7s var(--ease) 1.6s",
            }}
          >
            <MagneticButton href="#contact" className="btn-primary">Let's Connect</MagneticButton>
            <MagneticButton href="#projects" className="btn-secondary">View Projects</MagneticButton>
          </div>
        </div>
        <div
          className="hero-scroll-indicator"
          style={{ opacity: loaded ? 1 : 0, transition: "opacity 1s ease 2.2s" }}
        >
          Scroll
          <div className="scroll-line" />
        </div>
      </section>

      {/* ═══ ABOUT ═══ */}
      <Section id="about">
        <div ref={aboutRef}>
          <SectionTitle title="About Me" subtitle="The short version of a long story" isVisible={aboutVis} />
          <div className="about-grid">
            <StaggerReveal isVisible={aboutVis} baseDelay={0.3} stagger={0.15} className="about-text">
              <p>
                I'm a <strong>Full Stack Java Developer</strong> who thrives at the intersection of
                robust backend engineering and polished user experiences. I design systems that
                handle millions of requests, automate complex workflows, and integrate cutting-edge
                AI — all while keeping code clean, tested, and maintainable.
              </p>
              <p>
                At <strong>Verizon</strong>, I architect journey orchestration platforms that power
                real-time customer interactions at enterprise scale. Previously at <strong>Cognizant</strong>,
                I built insurance automation suites that dramatically reduced manual effort and processing times.
              </p>
              <p>
                I bring deep expertise in <strong>Spring Boot microservices</strong>, <strong>React
                frontends</strong>, <strong>AWS cloud infrastructure</strong>, and emerging <strong>GenAI
                technologies</strong> like RAG and LangChain. I care about performance, developer
                experience, and shipping features that actually matter.
              </p>
            </StaggerReveal>
            <div className="about-stats" style={{
              opacity: aboutVis ? 1 : 0, transform: aboutVis ? "translateY(0)" : "translateY(40px)",
              transition: "all 0.8s var(--ease) 0.5s",
            }}>
              {[
                { num: "3+", label: "Years Experience" },
                { num: "M+", label: "Daily API Calls" },
                { num: "40%", label: "Performance Gains" },
                { num: "85%", label: "Test Coverage" },
              ].map((s, i) => (
                <div key={i} className="stat-card" style={{
                  opacity: aboutVis ? 1 : 0,
                  transform: aboutVis ? "translateY(0)" : "translateY(30px)",
                  transition: `all 0.6s var(--ease) ${0.6 + i * 0.1}s`,
                }}>
                  <div className="stat-number">{s.num}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ═══ SKILLS ═══ */}
      <Section id="skills" className="skills-section">
        <div ref={skillsRef}>
          <SectionTitle title="Tech Arsenal" subtitle="Technologies I use to turn ideas into production systems" isVisible={skillsVis} />
          {skillGroups.map((group, gi) => (
            <div key={gi} className="skill-group">
              <div className="skill-group-label" style={{
                opacity: skillsVis ? 1 : 0,
                transition: `opacity 0.5s ease ${0.3 + gi * 0.1}s`,
              }}>
                {group.label}
              </div>
              <div className="skill-group-items">
                {group.items.map((item, ii) => (
                  <SkillBadge key={ii} name={item} isVisible={skillsVis} delay={0.4 + gi * 0.08 + ii * 0.04} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ═══ EXPERIENCE ═══ */}
      <Section id="experience">
        <div ref={expRef}>
          <SectionTitle title="Experience" subtitle="Where I've built things that matter" isVisible={expVis} />
          <div className="timeline">
            {experiences.map((exp, i) => (
              <TimelineCard key={i} {...exp} isRight={i % 2 === 1} isVisible={expVis} delay={0.3 + i * 0.2} />
            ))}
          </div>
        </div>
      </Section>

      {/* ═══ PROJECTS ═══ */}
      <Section id="projects" className="projects-section">
        <div ref={projRef}>
          <SectionTitle title="Featured Work" subtitle="Projects that showcase real impact at scale" isVisible={projVis} />
          <div className="projects-grid">
            {projects.map((p, i) => (
              <ProjectCard key={i} {...p} index={i} isVisible={projVis} />
            ))}
          </div>
        </div>
      </Section>

      {/* ═══ EDUCATION ═══ */}
      <Section id="education">
        <div ref={eduRef}>
          <SectionTitle title="Education" subtitle="Where my foundation was built" isVisible={eduVis} />
          <div className="edu-cards" style={{
            opacity: eduVis ? 1 : 0,
            transform: eduVis ? "translateY(0)" : "translateY(40px)",
            transition: "all 0.8s var(--ease) 0.3s",
          }}>
            <div className="edu-card">
              <div className="edu-degree">Master of Science in Information Technology</div>
              <div className="edu-school">The University of Cincinnati (UC)</div>
              <div className="edu-location">Ohio, USA</div>
            </div>
            <div className="edu-card" style={{ transitionDelay: "0.45s" }}>
              <div className="edu-degree">Bachelor of Technology in ECE</div>
              <div className="edu-school">Gokaraju Rangaraju Institute of Engineering & Technology</div>
              <div className="edu-location">Hyderabad, Telangana, India</div>
            </div>
          </div>
        </div>
      </Section>

      {/* ═══ CONTACT ═══ */}
      <Section id="contact" className="contact-section">
        <div ref={contactRef}>
          <div className="contact-wrapper">
            <div className="contact-big-text" style={{
              opacity: contactVis ? 1 : 0,
              transform: contactVis ? "translateY(0) scale(1)" : "translateY(40px) scale(0.95)",
              transition: "all 0.8s var(--ease) 0.2s",
            }}>
              Let's Build<br />Something Great
            </div>
            <p className="contact-sub" style={{
              opacity: contactVis ? 1 : 0,
              transition: "opacity 0.7s ease 0.5s",
            }}>
              I'm open to exciting opportunities, collaborations, and conversations
              about technology. Let's connect.
            </p>
            <div className="contact-links" style={{
              opacity: contactVis ? 1 : 0,
              transform: contactVis ? "translateY(0)" : "translateY(20px)",
              transition: "all 0.7s var(--ease) 0.6s",
            }}>
              <a href="mailto:prasanthchamarthi1@gmail.com" className="contact-link">
                ✉ prasanthchamarthi1@gmail.com
              </a>
              <a href="tel:+15139542389" className="contact-link">
                ☎ (513) 954-2389
              </a>
              <a href="https://linkedin.com/in/chsssp7" className="contact-link" target="_blank" rel="noopener noreferrer">
                ↗ LinkedIn
              </a>
              <a href="https://github.com/chsssp" className="contact-link" target="_blank" rel="noopener noreferrer">
                ↗ GitHub
              </a>
            </div>
          </div>
        </div>
      </Section>

      {/* ═══ FOOTER ═══ */}
      <footer className="footer">
        <p>Designed & built by <span>Sai Surya Siva Prasanth Chamarthi</span> · 2025</p>
      </footer>
    </>
  );
}
