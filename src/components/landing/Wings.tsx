"use client";

import { ArrowUpRight, Check, Lightbulb, Pause, Play, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useT, type TKey } from "@/i18n";
import styles from "./Wings.module.css";

// Progga's four wings as an explorer: pick a wing on the left, try a tiny live
// version of it on the stage. The wings take turns on their own until someone
// interacts (or asks for less motion), and the pause button stops it any time.

type WingId = "tutor" | "learn" | "campus" | "labs";

interface Wing {
  id: WingId;
  title: TKey;
  body: TKey;
  tag: TKey;
  cta: TKey;
  href: string;
  art: () => React.JSX.Element;
  demo: () => React.JSX.Element;
  tone: { tone: string; wash: string; tint: string; glow: string };
}

const WINGS: Wing[] = [
  {
    id: "tutor",
    title: "landing.wingTutor",
    body: "landing.wingTutorBody",
    tag: "landing.wingTutorTag",
    cta: "landing.wingTutorCta",
    href: "/tutor",
    art: TutorArt,
    demo: TutorDemo,
    tone: { tone: "#265ed7", wash: "#c3d9ff", tint: "#edf4ff", glow: "#7aa7ff" },
  },
  {
    id: "learn",
    title: "landing.wingLearn",
    body: "landing.wingLearnBody",
    tag: "landing.wingLearnTag",
    cta: "landing.wingLearnCta",
    href: "/tutor/learn",
    art: LearnArt,
    demo: LearnDemo,
    tone: { tone: "#087b78", wash: "#ade7da", tint: "#e6f8f5", glow: "#5fd3bd" },
  },
  {
    id: "campus",
    title: "landing.wingCampus",
    body: "landing.wingCampusBody",
    tag: "landing.wingCampusTag",
    cta: "landing.wingCampusCta",
    href: "/signup?role=PARENT",
    art: CampusArt,
    demo: CampusDemo,
    tone: { tone: "#6550bd", wash: "#d9d0ff", tint: "#f1efff", glow: "#a996ff" },
  },
  {
    id: "labs",
    title: "landing.wingLabs",
    body: "landing.wingLabsBody",
    tag: "landing.wingLabsTag",
    cta: "landing.wingLabsCta",
    href: "/lab",
    art: LabsArt,
    demo: LabsDemo,
    tone: { tone: "#106da1", wash: "#b9e5fc", tint: "#e8f6fe", glow: "#62c3f5" },
  },
];

const AUTOPLAY_MS = 7000;

const toneVars = (w: Wing) =>
  ({ "--tone": w.tone.tone, "--wash": w.tone.wash, "--tint": w.tone.tint, "--glow": w.tone.glow }) as CSSProperties;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function Wings() {
  const { t } = useT();
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  // autoplay runs until the visitor takes over; hovering or focusing only pauses it
  const [touched, setTouched] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [inView, setInView] = useState(false);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const playing = !reduced && !touched && !paused && !hovering && inView;
  const wing = WINGS[active];

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setActive((i) => (i + 1) % WINGS.length), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [playing, active]);

  // on phones the tabs are a sideways row: keep the active one in sight
  useEffect(() => {
    const tab = tabs.current[active];
    const row = tab?.parentElement;
    if (!tab || !row || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: tab.offsetLeft - 4, behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);

  const choose = useCallback((i: number, focus = false) => {
    setTouched(true);
    setActive(i);
    if (focus) tabs.current[i]?.focus();
  }, []);

  function onTabKey(e: KeyboardEvent) {
    const last = WINGS.length - 1;
    const next = { ArrowDown: active + 1, ArrowRight: active + 1, ArrowUp: active - 1, ArrowLeft: active - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    choose((next + WINGS.length) % WINGS.length, true);
  }

  // a gentle tilt that follows the pointer, so the stage feels like a window into each wing
  function onStageMove(e: PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType !== "mouse" || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stage.current.style.setProperty("--rx", `${(-y * 5).toFixed(2)}deg`);
    stage.current.style.setProperty("--ry", `${(x * 7).toFixed(2)}deg`);
    stage.current.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
    stage.current.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
  }
  function onStageLeave() {
    stage.current?.style.setProperty("--rx", "0deg");
    stage.current?.style.setProperty("--ry", "0deg");
  }

  const Demo = wing.demo;

  return (
    <section
      id="wings"
      ref={section}
      className={styles.wings}
      aria-labelledby="wings-heading"
      style={toneVars(wing)}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
    >
      <div className={styles.inner}>
        <div className={styles.intro}>
          <div>
            <span>{t("landing.whatIsProgga")}</span>
            <h2 id="wings-heading">{t("landing.wingsTitle")}</h2>
          </div>
          <p>{t("landing.wingsIntro")}</p>
        </div>

        <div className={styles.explorer}>
          <div className={styles.tabs} role="tablist" aria-label={t("landing.wingsTitle")} aria-orientation="vertical" onKeyDown={onTabKey}>
            {WINGS.map((w, i) => {
              const Art = w.art;
              const on = i === active;
              return (
                <button
                  key={w.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  id={`wing-tab-${w.id}`}
                  aria-selected={on}
                  aria-controls="wing-stage"
                  tabIndex={on ? 0 : -1}
                  className={styles.tab}
                  style={toneVars(w)}
                  data-on={on || undefined}
                  onClick={() => choose(i)}
                >
                  <span className={styles.tabArt} aria-hidden="true">
                    <svg viewBox="0 0 128 88" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <Art />
                    </svg>
                  </span>
                  <span className={styles.tabText}>
                    <strong>{t(w.title)}</strong>
                    <small>{t(w.tag)}</small>
                  </span>
                  {/* how long until the next wing, shown only while the wings take turns */}
                  {on && playing && <span key={`p-${active}`} className={styles.progress} style={{ animationDuration: `${AUTOPLAY_MS}ms` }} aria-hidden="true" />}
                </button>
              );
            })}
            {!reduced && !touched && (
              <button type="button" className={styles.autoplay} onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
                {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                {t(paused ? "landing.wingsPlay" : "landing.wingsPause")}
              </button>
            )}
          </div>

          <div
            ref={stage}
            id="wing-stage"
            role="tabpanel"
            aria-labelledby={`wing-tab-${wing.id}`}
            className={styles.stage}
            onPointerMove={onStageMove}
            onPointerLeave={onStageLeave}
            onPointerDown={() => setTouched(true)}
            onFocus={() => setTouched(true)}
          >
            <div className={styles.stageGlow} aria-hidden="true" />
            <div key={wing.id} className={styles.stageBody}>
              <div className={styles.stageDemo}>
                <Demo />
              </div>
              <div className={styles.stageCopy}>
                <h3>{t(wing.title)}</h3>
                <p>{t(wing.body)}</p>
                <Link href={wing.href} className={styles.cta}>
                  {t(wing.cta)} <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Live demos ─────────────────────────────────────────────

/** Progga never gives the answer: each tap reveals a stronger hint. */
function TutorDemo() {
  const { t } = useT();
  const hints: TKey[] = ["landing.demoTutorHint1", "landing.demoTutorHint2", "landing.demoTutorHint3"];
  const [shown, setShown] = useState(1);
  const done = shown >= hints.length;
  return (
    <div className={styles.chat}>
      <div className={styles.bubbleMe}>{t("landing.demoTutorQ")}</div>
      {hints.slice(0, shown).map((h, i) => (
        <div key={h} className={styles.bubbleProgga}>
          <Lightbulb size={15} aria-hidden="true" />
          <span>{t(h)}</span>
          <span className={styles.pips} aria-label={t("landing.demoTutorLevel", { n: i + 1, of: hints.length })}>
            {hints.map((_, j) => (
              <i key={j} data-on={j <= i || undefined} />
            ))}
          </span>
        </div>
      ))}
      <button type="button" className={styles.demoBtn} onClick={() => setShown((s) => (done ? 1 : s + 1))}>
        {done ? t("landing.demoTutorAgain") : t("landing.demoTutorMore")}
      </button>
    </div>
  );
}

/** Answer a question; the feedback explains instead of just marking. */
function LearnDemo() {
  const { t, n } = useT();
  const options = ["H₂O", "CO₂", "O₂", "NaCl"];
  const [picked, setPicked] = useState<string | null>(null);
  const right = picked === "H₂O";
  return (
    <div className={styles.quiz}>
      <div className={styles.quizTop}>
        <span>{t("landing.demoLearnTopic")}</span>
        <span className={styles.meter} aria-hidden="true">
          <i style={{ width: picked ? (right ? "100%" : "66%") : "66%" }} />
        </span>
      </div>
      <p className={styles.quizQ}>{t("landing.demoLearnQ")}</p>
      <div className={styles.options}>
        {options.map((o) => {
          const state = picked === null ? undefined : o === "H₂O" ? "right" : o === picked ? "wrong" : undefined;
          return (
            <button key={o} type="button" data-state={state} disabled={picked !== null} onClick={() => setPicked(o)}>
              {o}
              {state === "right" && <Check size={15} aria-hidden="true" />}
              {state === "wrong" && <X size={15} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <div className={styles.quizFoot} aria-live="polite">
        {picked === null ? (
          <span>{t("landing.demoLearnPick")}</span>
        ) : (
          <>
            <span>{t(right ? "landing.demoLearnRight" : "landing.demoLearnWrong")}</span>
            {right && <b className={styles.xp}>+{n(10)} XP</b>}
            <button type="button" className={styles.linkBtn} onClick={() => setPicked(null)}>
              {t("landing.demoAgain")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** What a guardian sees: independent work through the week, a recurring mistake, a daily limit. */
function CampusDemo() {
  const { t, n, ui } = useT();
  const week = [42, 58, 50, 71, 64, 80, 76];
  const days = ui === "bn" ? ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র"] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
  const [limit, setLimit] = useState(45);
  return (
    <div className={styles.campus}>
      <div className={styles.campusHead}>
        <span>{t("landing.demoCampusTitle")}</span>
        <b>{n(76)}%</b>
      </div>
      <div className={styles.bars} aria-hidden="true">
        {week.map((v, i) => (
          <span key={i} style={{ "--h": `${Math.round(v * 0.95)}px`, animationDelay: `${i * 70}ms` } as CSSProperties}>
            <i />
            <small>{days[i]}</small>
          </span>
        ))}
      </div>
      <div className={styles.alert}>
        <Sparkles size={14} aria-hidden="true" /> {t("landing.demoCampusMistake")}
      </div>
      <label className={styles.limit}>
        <span>
          {t("landing.demoCampusLimit")} <b>{t("landing.demoCampusMinutes", { n: n(limit) })}</b>
        </span>
        <input type="range" min={15} max={120} step={15} value={limit} onChange={(e) => setLimit(Number(e.target.value))} />
      </label>
    </div>
  );
}

/** Student projects orbiting a lab: tap one to see what it would do. */
function LabsDemo() {
  const { t } = useT();
  const projects: { title: TKey; body: TKey }[] = [
    { title: "landing.demoLabsFlood", body: "landing.demoLabsFloodBody" },
    { title: "landing.demoLabsCrop", body: "landing.demoLabsCropBody" },
    { title: "landing.demoLabsBus", body: "landing.demoLabsBusBody" },
  ];
  const [open, setOpen] = useState(0);
  return (
    <div className={styles.labs}>
      <div className={styles.orbit} aria-hidden="true">
        <span className={styles.core}>AI</span>
        <i className={styles.ring} />
        <i className={`${styles.ring} ${styles.ring2}`} />
      </div>
      <div className={styles.projects}>
        {projects.map((p, i) => (
          <button key={p.title} type="button" data-on={open === i || undefined} onClick={() => setOpen(i)} aria-pressed={open === i}>
            {t(p.title)}
          </button>
        ))}
      </div>
      <p className={styles.projectBody} aria-live="polite">
        <span className={styles.soon}>{t("landing.demoLabsSoon")}</span> {t(projects[open].body)}
      </p>
    </div>
  );
}

// ── Tab icons ──────────────────────────────────────────────

function TutorArt() {
  return (
    <>
      <path fill="var(--wash)" d="M55 34h40q9 0 9 9v17q0 9-9 9h-2v10L79 69H55q-9 0-9-9V43q0-9 9-9Z" />
      <path fill="white" d="M33 14h40q10 0 10 10v20q0 10-10 10H49L34 66V54h-1q-10 0-10-10V24q0-10 10-10Z" />
      <path d="M36 27h32M36 35h22M36 43h15" />
      <path fill="currentColor" d="M96 8q1 10 10 11-9 1-10 10-1-9-10-10 9-1 10-11Z" />
    </>
  );
}

function LearnArt() {
  return (
    <>
      <path fill="var(--wash)" d="M20 26q25-5 44 5 19-10 44-5v45q-25-5-44 5-19-10-44-5Z" />
      <path fill="white" d="M26 17q23-1 38 10 15-11 38-10v46q-23-1-38 9-15-10-38-9Z" />
      <path d="M64 27v45M35 30q11 0 20 5M35 39q11 0 20 5" />
      <circle cx="97" cy="58" r="15" fill="white" />
      <path d="m90 58 5 5 9-10" strokeWidth="3" />
    </>
  );
}

function CampusArt() {
  return (
    <>
      <path fill="var(--wash)" d="M23 40h82v31H23Z" />
      <path fill="white" d="M43 36 64 21l21 15v35H43Z" />
      <path d="m37 39 27-20 27 20M64 19V6" />
      <path fill="currentColor" d="M64 6h17l-4 4 4 4H64Z" />
      <path d="M56 71V53h16v18M16 71h96" />
    </>
  );
}

function LabsArt() {
  return (
    <>
      <ellipse cx="64" cy="44" rx="45" ry="16" fill="var(--wash)" transform="rotate(-38 64 44)" />
      <ellipse cx="64" cy="44" rx="45" ry="16" transform="rotate(38 64 44)" />
      <ellipse cx="64" cy="44" rx="16" ry="38" />
      <circle cx="64" cy="44" r="7" fill="currentColor" />
    </>
  );
}
