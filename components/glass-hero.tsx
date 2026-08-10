"use client";

import React, { useEffect, useRef } from "react";

const DESKTOP_RADIUS = 235;
const MOBILE_RADIUS = 150;

export default function GlassHero() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rawPos = useRef({ x: -999, y: -999 });
  const smoothPos = useRef({ x: -999, y: -999 });
  const currentRadius = useRef(0);
  const targetRadius = useRef(0);
  const isTouchTracking = useRef(false);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Check prefers-reduced-motion
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isReducedMotion = mediaQuery.matches;

    const onMotionPreferenceChange = (e: MediaQueryListEvent) => {
      isReducedMotion = e.matches;
    };
    mediaQuery.addEventListener("change", onMotionPreferenceChange);

    const lerp = (start: number, end: number, factor: number) =>
      start + (end - start) * factor;

    // Dedicated single RAF animation loop
    const tick = () => {
      const posFactor = isReducedMotion ? 1 : 0.14;
      const radFactor = isReducedMotion ? 1 : 0.12;

      // Interpolate coordinates
      smoothPos.current.x = lerp(smoothPos.current.x, rawPos.current.x, posFactor);
      smoothPos.current.y = lerp(smoothPos.current.y, rawPos.current.y, posFactor);

      // Interpolate mask radius
      currentRadius.current = lerp(
        currentRadius.current,
        targetRadius.current,
        radFactor
      );

      // Snap near-zero radius
      if (currentRadius.current < 0.05 && targetRadius.current === 0) {
        currentRadius.current = 0;
      }

      // Update CSS variables directly on container element without React re-renders
      el.style.setProperty("--reveal-x", `${smoothPos.current.x.toFixed(2)}px`);
      el.style.setProperty("--reveal-y", `${smoothPos.current.y.toFixed(2)}px`);
      el.style.setProperty(
        "--reveal-radius",
        `${currentRadius.current.toFixed(2)}px`
      );

      rafId.current = requestAnimationFrame(tick);
    };

    rafId.current = requestAnimationFrame(tick);

    return () => {
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
      }
      mediaQuery.removeEventListener("change", onMotionPreferenceChange);
    };
  }, []);

  // Desktop Pointer Handlers
  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      rawPos.current = { x, y };
      smoothPos.current = { x, y };
      targetRadius.current = DESKTOP_RADIUS;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (e.pointerType === "mouse") {
      rawPos.current = { x, y };
      if (targetRadius.current === 0) {
        targetRadius.current = DESKTOP_RADIUS;
      }
    } else if (isTouchTracking.current) {
      rawPos.current = { x, y };
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      targetRadius.current = 0;
    }
  };

  // Mobile Touch Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") {
      isTouchTracking.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Fallback for browsers that don't support pointer capture
      }
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      rawPos.current = { x, y };
      smoothPos.current = { x, y };
      targetRadius.current = MOBILE_RADIUS;
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") {
      isTouchTracking.current = false;
      targetRadius.current = 0;
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Safe fallback
      }
    }
  };

  return (
    <div className="w-full bg-[#edf5ff] text-[#090e17]">
      {/* ========================================================================= */}
      {/* 1. HERO CHAPTER (100dvh Full-Screen Interactive Portrait Experience)     */}
      {/* ========================================================================= */}
      <section
        ref={containerRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        className="relative isolate min-h-[100dvh] h-[100dvh] min-w-[320px] w-full overflow-hidden select-none bg-[#edf5ff] text-[#090e17] touch-none"
        style={{
          WebkitTouchCallout: "none",
        }}
      >
        {/* LAYER 1: Base Editorial Portrait */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-portrait-base bg-cover bg-center bg-no-repeat pointer-events-none anim-portrait"
        />

        {/* LAYER 2: Reveal Liquid-Glass Anatomical Transformation Portrait */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] bg-portrait-reveal bg-cover bg-center bg-no-repeat reveal-mask-layer pointer-events-none"
        />

        {/* LAYER 3: Technical Editorial Grid (Understated & Non-blocking) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[3] pointer-events-none anim-grid"
        >
          {/* Desktop 12 Columns Grid */}
          <div className="hidden md:grid h-full w-full grid-cols-12 grid-rows-4 px-[max(5.6vw,2rem)] opacity-[0.20]">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={`col-${i}`}
                className="border-r border-[#64748b]/30 h-full first:border-l"
              />
            ))}
          </div>

          {/* Mobile 4 Columns Grid */}
          <div className="grid md:hidden h-full w-full grid-cols-4 grid-rows-6 px-5 opacity-[0.12]">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={`m-col-${i}`}
                className="border-r border-[#64748b]/30 h-full first:border-l"
              />
            ))}
          </div>
        </div>

        {/* LAYER 4: Oversized Geometric Circle (Understated Accent) */}
        <div
          aria-hidden="true"
          className="absolute z-[4] pointer-events-none rounded-full border border-blue-400/20 anim-grid
            w-[150vw] h-[150vw] left-[-76%] top-[-8%] opacity-[0.15]
            md:w-[min(78vw,72rem)] md:h-[min(78vw,72rem)] md:left-[8%] md:top-[-36%] md:opacity-[0.25]"
        />

        {/* LAYER 5: Navigation (Safe-Area Aware, Header + Nav Semantic) */}
        <header className="relative z-[10] w-full pt-[max(2.5rem,env(safe-area-inset-top))] px-[max(5.6vw,2rem)] max-md:px-5 anim-nav">
          <nav
            aria-label="Main Navigation"
            className="flex items-center justify-between w-full"
          >
            {/* Brand Identity & Monogram */}
            <div className="flex items-center gap-3 md:gap-4">
              {/* Original Geometric Inline SVG Monogram for "I" (Only in top nav) */}
              <div
                className="flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-xl bg-white/85 backdrop-blur-md border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.04)] text-[#090e17] transition-transform duration-300 hover:scale-105"
                aria-label="Monogram I"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="stroke-current"
                >
                  <path
                    d="M7 4.5H17M7 19.5H17M12 4.5V19.5"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="12" r="1.5" fill="#2563eb" />
                </svg>
              </div>

              <div className="flex flex-col">
                <span className="font-sans font-medium text-[0.95rem] md:text-[1.05rem] tracking-tight text-[#090e17]">
                  Ibrahim Khalil Manik
                </span>
                <span className="font-mono text-[0.68rem] md:text-[0.72rem] tracking-wider uppercase text-slate-500">
                  SOFTWARE ENGINEERING
                </span>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-8 font-mono text-[0.82rem] tracking-wide text-slate-600">
              <a
                href="#about"
                className="min-h-[44px] min-w-[44px] flex items-center hover:text-[#090e17] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md px-1"
              >
                About
              </a>
              <a
                href="#work"
                className="min-h-[44px] min-w-[44px] flex items-center hover:text-[#090e17] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md px-1"
              >
                Work
              </a>
              <a
                href="#experience"
                className="min-h-[44px] min-w-[44px] flex items-center hover:text-[#090e17] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md px-1"
              >
                Experience
              </a>
              <a
                href="#contact"
                className="min-h-[44px] min-w-[44px] flex items-center hover:text-[#090e17] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md px-1"
              >
                Contact
              </a>
            </div>

            {/* Right CTA Button */}
            <div>
              <a
                href="mailto:ibrahimmanik.official@gmail.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center min-h-[44px] px-5 md:px-6 rounded-full bg-white/90 hover:bg-white text-[#090e17] font-mono text-[0.78rem] md:text-[0.82rem] tracking-wider uppercase backdrop-blur-md border border-slate-200/90 shadow-[0_2px_14px_rgba(0,0,0,0.05)] transition-all duration-300 hover:shadow-[0_4px_20px_rgba(37,99,235,0.12)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 active:scale-95"
              >
                Let&apos;s talk
              </a>
            </div>
          </nav>
        </header>

        {/* LAYER 6: Main Hero Content & Typography */}
        <div className="relative z-[8] w-full h-[calc(100dvh-max(2.5rem,env(safe-area-inset-top))-4rem)] min-h-[42rem] pointer-events-none">
          {/* Main 3-Line Headline */}
          <div className="absolute left-[max(5.6vw,2rem)] max-md:left-5 max-md:top-[14%] top-[34%] max-md:w-[62%] md:max-w-xl pointer-events-none">
            <h1 className="font-sans font-light text-[#090e17] select-none tracking-[-0.085em] leading-[0.87] md:leading-[0.93] text-[clamp(2.7rem,12.5vw,3.8rem)] md:text-[clamp(5.4rem,6.2vw,6.8rem)]">
              <span className="block anim-headline-1">Building</span>
              <span className="block anim-headline-2">With</span>
              <span className="block anim-headline-3 font-normal text-slate-900">
                Purpose.
              </span>
            </h1>
          </div>

          {/* Right side is intentionally kept spacious and clean without any text block */}

          {/* Bottom-Left Positioning Introduction & Interactive CTA Button */}
          <div className="absolute left-[max(5.6vw,2rem)] max-md:left-5 bottom-[max(2rem,env(safe-area-inset-bottom))] md:bottom-[max(3rem,env(safe-area-inset-bottom))] max-w-[21rem] md:max-w-lg pointer-events-auto anim-intro">
            <p className="font-sans text-[0.88rem] md:text-[1.02rem] leading-snug md:leading-relaxed text-slate-700 font-normal select-none">
              Software engineering student focused on problem solving and
              building efficient, user-focused software solutions through
              hands-on learning and experimentation.
            </p>

            <div className="mt-5 md:mt-6">
              <a
                href="#story-start"
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-white/95 hover:bg-white text-[#090e17] font-mono text-[0.8rem] md:text-[0.84rem] tracking-wider uppercase backdrop-blur-md border border-slate-200/90 shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all duration-300 hover:shadow-[0_6px_24px_rgba(37,99,235,0.15)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 active:scale-95 group"
              >
                <span>Explore my work</span>
                <svg
                  className="w-3.5 h-3.5 ml-2 transition-transform duration-300 group-hover:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 14l-7 7m0 0l-7-7m7 7V3"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. CONTINUOUS EDITORIAL SCROLL NARRATIVE                                   */}
      {/* ========================================================================= */}
      <main
        id="story-start"
        className="relative w-full overflow-hidden bg-[#edf5ff] text-[#090e17] px-[max(5.6vw,2rem)] max-md:px-5 pb-24 md:pb-36"
      >
        {/* Subtle continuous vertical guide lines */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none px-[max(5.6vw,2rem)] max-md:px-5 opacity-[0.14]"
        >
          <div className="h-full w-full border-l border-r border-[#64748b]/30" />
        </div>

        <div className="relative z-[2] max-w-5xl mx-auto space-y-32 md:space-y-44 pt-20 md:pt-32">
          {/* ===================================================================== */}
          {/* CHAPTER 1: IDENTITY & POSITIONING                                      */}
          {/* ===================================================================== */}
          <section id="about" className="space-y-10 scroll-mt-24">
            <div className="flex items-center gap-3 font-mono text-[0.72rem] md:text-[0.78rem] tracking-widest uppercase text-slate-500">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-600" />
              <span>01 // IDENTITY & BACKGROUND</span>
            </div>

            <div className="space-y-6">
              <h2 className="font-sans font-light tracking-[-0.06em] text-[clamp(2.8rem,8vw,5.5rem)] leading-[0.92] text-[#090e17]">
                <span className="block">IBRAHIM</span>
                <span className="block">KHALIL</span>
                <span className="block font-normal text-slate-900">MANIK</span>
              </h2>

              <p className="font-sans text-[1.1rem] md:text-[1.35rem] leading-relaxed text-slate-700 max-w-3xl font-light">
                Passionate and detail-oriented software engineering student
                focused on problem solving and building efficient, user-focused
                software solutions.
              </p>
            </div>
          </section>

          {/* ===================================================================== */}
          {/* CHAPTER 2: ACADEMIC FOUNDATION (EDUCATION)                             */}
          {/* ===================================================================== */}
          <section className="space-y-12">
            <div className="flex items-center gap-3 font-mono text-[0.72rem] md:text-[0.78rem] tracking-widest uppercase text-slate-500">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-600" />
              <span>02 // ACADEMIC FOUNDATION</span>
            </div>

            <div className="space-y-12 border-l-2 border-slate-200 pl-6 md:pl-10">
              {/* Higher Education */}
              <div className="space-y-2">
                <div className="font-mono text-[0.75rem] md:text-[0.8rem] tracking-wider uppercase text-blue-600 font-medium">
                  2025 — PRESENT • 2ND YEAR
                </div>
                <h3 className="font-sans text-2xl md:text-3xl font-normal text-[#090e17] tracking-tight">
                  B.Sc. in Software Engineering
                </h3>
              </div>

              {/* H.S.C */}
              <div className="space-y-2">
                <div className="font-mono text-[0.75rem] md:text-[0.8rem] tracking-wider uppercase text-slate-500">
                  SCIENCE • 2020 — 2022 • H.S.C • GPA 5.00
                </div>
                <h3 className="font-sans text-2xl md:text-3xl font-normal text-[#090e17] tracking-tight">
                  Kushtia Government College
                </h3>
              </div>

              {/* S.S.C */}
              <div className="space-y-2">
                <div className="font-mono text-[0.75rem] md:text-[0.8rem] tracking-wider uppercase text-slate-500">
                  SCIENCE • 2019 — 2020 • S.S.C • GPA 5.00
                </div>
                <h3 className="font-sans text-2xl md:text-3xl font-normal text-[#090e17] tracking-tight">
                  Kushtia Zilla School
                </h3>
              </div>
            </div>
          </section>

          {/* ===================================================================== */}
          {/* CHAPTER 3: EXPERIENCE (MESON)                                          */}
          {/* ===================================================================== */}
          <section id="experience" className="space-y-10 scroll-mt-24">
            <div className="flex items-center gap-3 font-mono text-[0.72rem] md:text-[0.78rem] tracking-widest uppercase text-slate-500">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-600" />
              <span>03 // EXPERIENCE</span>
            </div>

            <div className="space-y-6">
              <div>
                <div className="font-mono text-[0.78rem] md:text-[0.84rem] tracking-wider uppercase text-blue-600 font-medium">
                  MESON — ONLINE-BASED EDUCATION PLATFORM • 2024 — 2025
                </div>
                <h3 className="font-sans text-3xl md:text-4xl font-normal text-[#090e17] tracking-tight mt-2">
                  Instructor & Book Writer
                </h3>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-200">
                <p className="font-sans text-[1rem] md:text-[1.12rem] text-slate-700 leading-relaxed">
                  • Managed the online page.
                </p>
                <p className="font-sans text-[1rem] md:text-[1.12rem] text-slate-700 leading-relaxed">
                  • Instructed students about their studies.
                </p>
                <p className="font-sans text-[1rem] md:text-[1.12rem] text-slate-700 leading-relaxed">
                  • Wrote Physics books.
                </p>
                <p className="font-sans text-[1rem] md:text-[1.12rem] text-slate-700 leading-relaxed">
                  • Wrote Chemistry books.
                </p>
              </div>
            </div>
          </section>

          {/* ===================================================================== */}
          {/* CHAPTER 4: WHAT I WORK WITH (SKILLS)                                   */}
          {/* ===================================================================== */}
          <section id="work" className="space-y-10 scroll-mt-24">
            <div className="flex items-center gap-3 font-mono text-[0.72rem] md:text-[0.78rem] tracking-widest uppercase text-slate-500">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-600" />
              <span>04 // WHAT I WORK WITH</span>
            </div>

            <div className="space-y-6">
              <h3 className="font-sans font-light tracking-[-0.04em] text-[clamp(2.2rem,5vw,3.6rem)] leading-none text-[#090e17]">
                Core Skills & Tools
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-12 pt-6 border-t border-slate-200">
                <div className="space-y-1">
                  <span className="font-mono text-[0.72rem] text-slate-400">01</span>
                  <p className="font-sans text-xl md:text-2xl font-normal text-slate-900">
                    Problem Solving — C
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-[0.72rem] text-slate-400">02</span>
                  <p className="font-sans text-xl md:text-2xl font-normal text-slate-900">
                    MS Word
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-[0.72rem] text-slate-400">03</span>
                  <p className="font-sans text-xl md:text-2xl font-normal text-slate-900">
                    MS Excel
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-[0.72rem] text-slate-400">04</span>
                  <p className="font-sans text-xl md:text-2xl font-normal text-slate-900">
                    MS PowerPoint
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-[0.72rem] text-slate-400">05</span>
                  <p className="font-sans text-xl md:text-2xl font-normal text-slate-900">
                    Debating
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ===================================================================== */}
          {/* CHAPTER 5: ACHIEVEMENTS & LANGUAGES                                    */}
          {/* ===================================================================== */}
          <section className="space-y-10">
            <div className="flex items-center gap-3 font-mono text-[0.72rem] md:text-[0.78rem] tracking-widest uppercase text-slate-500">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-600" />
              <span>05 // ACHIEVEMENTS & LANGUAGES</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-6 border-t border-slate-200">
              {/* Achievements */}
              <div className="space-y-6">
                <div className="font-mono text-[0.75rem] uppercase tracking-wider text-slate-500">
                  National & Institutional Awards
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-sans text-lg md:text-xl font-medium text-slate-900">
                      Intra Hall Debate Champion
                    </h4>
                    <p className="font-mono text-[0.78rem] text-slate-500 mt-0.5">
                      YKSG-1
                    </p>
                  </div>
                  <div>
                    <h4 className="font-sans text-lg md:text-xl font-medium text-slate-900">
                      National Service Award
                    </h4>
                    <p className="font-mono text-[0.78rem] text-slate-500 mt-0.5">
                      Scouting
                    </p>
                  </div>
                </div>
              </div>

              {/* Languages */}
              <div className="space-y-6">
                <div className="font-mono text-[0.75rem] uppercase tracking-wider text-slate-500">
                  Languages
                </div>
                <div className="space-y-2 font-sans text-lg md:text-xl text-slate-800">
                  <p>English</p>
                  <p>Bangla</p>
                </div>
              </div>
            </div>
          </section>

          {/* ===================================================================== */}
          {/* CHAPTER 6: CONCLUDING MOMENT (CONTACT)                                 */}
          {/* ===================================================================== */}
          <section id="contact" className="space-y-10 pt-12 border-t-2 border-slate-300 scroll-mt-24">
            <div className="flex items-center gap-3 font-mono text-[0.72rem] md:text-[0.78rem] tracking-widest uppercase text-slate-500">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-600" />
              <span>06 // LET&apos;S CONNECT</span>
            </div>

            <div className="space-y-8">
              <h2 className="font-sans font-light tracking-[-0.07em] text-[clamp(2.6rem,7.5vw,5.5rem)] leading-[0.92] text-[#090e17]">
                <span className="block">LET&apos;S</span>
                <span className="block">BUILD</span>
                <span className="block">SOMETHING</span>
                <span className="block font-normal text-slate-900">MEANINGFUL.</span>
              </h2>

              <div className="pt-2">
                <a
                  href="mailto:ibrahimmanik.official@gmail.com"
                  className="font-mono text-[1.05rem] md:text-[1.3rem] text-blue-600 hover:underline tracking-tight break-all"
                >
                  ibrahimmanik.official@gmail.com
                </a>
              </div>

              <div>
                <a
                  href="mailto:ibrahimmanik.official@gmail.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center min-h-[48px] px-8 py-3 rounded-full bg-white hover:bg-slate-50 text-[#090e17] font-mono text-[0.84rem] md:text-[0.88rem] tracking-wider uppercase border border-slate-300 shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-[0_6px_28px_rgba(37,99,235,0.18)] transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 active:scale-95"
                >
                  Let&apos;s talk →
                </a>
              </div>
            </div>

            {/* Sub-footer */}
            <footer className="pt-20 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[0.72rem] text-slate-400 border-t border-slate-200/80">
              <span>© {new Date().getFullYear()} IBRAHIM KHALIL MANIK</span>
              <span>SOFTWARE ENGINEERING STUDENT • BANGLADESH</span>
            </footer>
          </section>
        </div>
      </main>
    </div>
  );
}
