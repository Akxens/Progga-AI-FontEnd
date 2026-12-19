"use client";

import { ArrowRight, Atom, BookOpenCheck, Calculator, Check, Dna, FlaskConical, Globe2, Languages, Laptop, PenLine, Rocket, Sigma, TestTube, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useT, type TKey } from "@/i18n";
import styles from "./Journey.module.css";

// "From Class 3 to HSC": pick a stage and a class on a rising path, see that class's
// NCTB subjects and a sample first lesson, then jump straight into it.

type Band = "p" | "j" | "s" | "h"; // classes 3–5, 6–8, SSC (9–10), HSC (11–12)
type StageId = "school" | "ssc" | "hsc";

interface Subject {
  id: string;
  en: string;
  bn: string;
  icon: LucideIcon;
  from: number;
  to: number;
  /** a sample first lesson for each band this subject is taught in */
  topics: Partial<Record<Band, { en: string; bn: string }>>;
}

// mirrors the backend's subject list (ids, names, class ranges)
const SUBJECTS: Subject[] = [
  {
    id: "math", en: "Mathematics", bn: "গণিত", icon: Calculator, from: 3, to: 10,
    topics: { p: { en: "Fractions", bn: "ভগ্নাংশ" }, j: { en: "Simple equations", bn: "সরল সমীকরণ" }, s: { en: "Pythagoras' theorem", bn: "পিথাগোরাসের উপপাদ্য" } },
  },
  {
    id: "science", en: "Science", bn: "বিজ্ঞান", icon: FlaskConical, from: 3, to: 10,
    topics: { p: { en: "Plants and their parts", bn: "উদ্ভিদ ও এর অংশ" }, j: { en: "Light and reflection", bn: "আলো ও প্রতিফলন" }, s: { en: "Acids, bases and salts", bn: "অম্ল, ক্ষারক ও লবণ" } },
  },
  {
    id: "english", en: "English", bn: "ইংরেজি", icon: Languages, from: 3, to: 12,
    topics: { p: { en: "Describing my family", bn: "আমার পরিবারের বর্ণনা" }, j: { en: "Tenses in everyday sentences", bn: "দৈনন্দিন বাক্যে কাল (Tense)" }, s: { en: "Writing a formal letter", bn: "আনুষ্ঠানিক চিঠি লেখা" }, h: { en: "Building a strong paragraph", bn: "সুগঠিত অনুচ্ছেদ লেখা" } },
  },
  {
    id: "bangla", en: "Bangla", bn: "বাংলা", icon: PenLine, from: 3, to: 12,
    topics: { p: { en: "Conjunct letters", bn: "যুক্তবর্ণ" }, j: { en: "Case and inflection", bn: "কারক ও বিভক্তি" }, s: { en: "Compound words (Samas)", bn: "সমাস" }, h: { en: "Sentence transformation", bn: "বাক্যের রূপান্তর" } },
  },
  {
    id: "bgs", en: "Bangladesh & Global Studies", bn: "বাংলাদেশ ও বিশ্বপরিচয়", icon: Globe2, from: 3, to: 10,
    topics: { p: { en: "Our country Bangladesh", bn: "আমাদের দেশ বাংলাদেশ" }, j: { en: "The Liberation War", bn: "মহান মুক্তিযুদ্ধ" }, s: { en: "Population and development", bn: "জনসংখ্যা ও উন্নয়ন" } },
  },
  {
    id: "ict", en: "ICT", bn: "তথ্য ও যোগাযোগ প্রযুক্তি", icon: Laptop, from: 6, to: 12,
    topics: { j: { en: "How the internet works", bn: "ইন্টারনেট কীভাবে কাজ করে" }, s: { en: "Number systems", bn: "সংখ্যা পদ্ধতি" }, h: { en: "First steps in C programming", bn: "সি প্রোগ্রামিংয়ের প্রথম ধাপ" } },
  },
  {
    id: "physics", en: "Physics", bn: "পদার্থবিজ্ঞান", icon: Atom, from: 9, to: 12,
    topics: { s: { en: "Motion and force", bn: "গতি ও বল" }, h: { en: "Vectors", bn: "ভেক্টর" } },
  },
  {
    id: "chemistry", en: "Chemistry", bn: "রসায়ন", icon: TestTube, from: 9, to: 12,
    topics: { s: { en: "Structure of matter", bn: "পদার্থের গঠন" }, h: { en: "Chemical bonding", bn: "রাসায়নিক বন্ধন" } },
  },
  {
    id: "biology", en: "Biology", bn: "জীববিজ্ঞান", icon: Dna, from: 9, to: 12,
    topics: { s: { en: "The cell and its parts", bn: "কোষ ও এর গঠন" }, h: { en: "Cell division", bn: "কোষ বিভাজন" } },
  },
  {
    id: "higher-math", en: "Higher Math", bn: "উচ্চতর গণিত", icon: Sigma, from: 9, to: 12,
    topics: { s: { en: "Sets and functions", bn: "সেট ও ফাংশন" }, h: { en: "Differentiation", bn: "অন্তরীকরণ" } },
  },
];

const STAGES: { id: StageId; label: TKey; note: TKey; classes: number[]; tone: string; glow: string }[] = [
  { id: "school", label: "landing.journeySchool", note: "landing.journeySchoolNote", classes: [3, 4, 5, 6, 7, 8], tone: "#38bdf8", glow: "#2563eb" },
  { id: "ssc", label: "landing.journeySsc", note: "landing.journeySscNote", classes: [9, 10], tone: "#a78bfa", glow: "#7c3aed" },
  { id: "hsc", label: "landing.journeyHsc", note: "landing.journeyHscNote", classes: [11, 12], tone: "#fbbf24", glow: "#d97706" },
];

const GRADES = STAGES.flatMap((s) => s.classes);
const bandOf = (g: number): Band => (g <= 5 ? "p" : g <= 8 ? "j" : g <= 10 ? "s" : "h");
const stageOf = (g: number) => STAGES.find((s) => s.classes.includes(g))!;

// The rising path: one point per class, in a 520 × 400 box, climbing left to right.
const VIEW = { w: 520, h: 400 };
const POINTS = GRADES.map((_, i) => {
  const t = i / (GRADES.length - 1);
  return { x: 34 + t * 452, y: 360 - 310 * Math.pow(t, 0.9) + Math.sin(t * Math.PI * 3) * 16 };
});
/** A smooth curve through the points (Catmull-Rom turned into Bézier segments). */
const PATH = POINTS.reduce((d, p, i, a) => {
  if (i === 0) return `M${p.x},${p.y}`;
  const p0 = a[i - 2] ?? a[i - 1];
  const p1 = a[i - 1];
  const p3 = a[i + 1] ?? p;
  const c1 = { x: p1.x + (p.x - p0.x) / 6, y: p1.y + (p.y - p0.y) / 6 };
  const c2 = { x: p.x - (p3.x - p1.x) / 6, y: p.y - (p3.y - p1.y) / 6 };
  return `${d} C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
}, "");
const pct = (p: { x: number; y: number }) => ({ left: `${(p.x / VIEW.w) * 100}%`, top: `${(p.y / VIEW.h) * 100}%` });

const STEPS: TKey[] = ["landing.journeyStep1", "landing.journeyStep2", "landing.journeyStep3"];

export function Journey() {
  const { t, n, ui } = useT();
  const [grade, setGrade] = useState(7);
  const [subjectId, setSubjectId] = useState("math");
  const [ticked, setTicked] = useState(0);
  const sky = useRef<HTMLElement>(null);
  const chipRow = useRef<HTMLDivElement>(null);
  const stage = stageOf(grade);
  const subjects = useMemo(() => SUBJECTS.filter((s) => s.from <= grade && grade <= s.to), [grade]);
  const subject = subjects.find((s) => s.id === subjectId) ?? subjects[0];
  const topic = subject.topics[bandOf(grade)] ?? Object.values(subject.topics)[0]!;
  const name = (x: { en: string; bn: string }) => (ui === "bn" ? x.bn : x.en);
  const href = `/tutor/learn?grade=${grade}&subject=${subject.id}`;

  // the sample lesson ticks through its steps each time the class or subject changes
  useEffect(() => {
    setTicked(0);
    const timers = STEPS.map((_, i) => window.setTimeout(() => setTicked(i + 1), 450 + i * 550));
    return () => timers.forEach(clearTimeout);
  }, [grade, subject.id]);

  // phones: keep the chosen class chip in view
  useEffect(() => {
    const row = chipRow.current;
    const chip = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!row || !chip || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: chip.offsetLeft - 8, behavior: "smooth" });
  }, [grade]);

  function pickStage(id: StageId) {
    const s = STAGES.find((x) => x.id === id)!;
    if (!s.classes.includes(grade)) setGrade(s.id === "school" ? 7 : s.classes[0]);
  }

  // stars drift a little with the pointer, the near layer more than the far one
  function onMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse" || !sky.current) return;
    const r = sky.current.getBoundingClientRect();
    sky.current.style.setProperty("--px", `${((e.clientX - r.left) / r.width - 0.5).toFixed(3)}`);
    sky.current.style.setProperty("--py", `${((e.clientY - r.top) / r.height - 0.5).toFixed(3)}`);
  }

  const marker = POINTS[GRADES.indexOf(grade)];
  const tone = { "--tone": stage.tone, "--glow": stage.glow } as CSSProperties;

  return (
    <section id="classes" ref={sky} className={styles.journey} style={tone} onPointerMove={onMove} aria-labelledby="journey-heading">
      <div className={styles.stars} aria-hidden="true" />
      <div className={`${styles.stars} ${styles.near}`} aria-hidden="true" />
      <div className={styles.aura} aria-hidden="true" />

      <div className={styles.inner}>
        <header className={styles.head}>
          <span className={styles.eyebrow}>{t("landing.journeyEyebrow")}</span>
          <h2 id="journey-heading">{t("landing.journeyTitle")}</h2>
          <p>{t("landing.journeyBody")}</p>
        </header>

        <div className={styles.stages} role="group" aria-label={t("landing.journeyChooseClass")}>
          {STAGES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === stage.id}
              style={{ "--tone": s.tone } as CSSProperties}
              onClick={() => pickStage(s.id)}
            >
              <strong>{t(s.label)}</strong>
              <small>{t(s.note)}</small>
            </button>
          ))}
        </div>

        <div className={styles.grid}>
          {/* the path, with a node for every class */}
          <div className={styles.map}>
            <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden="true">
              <defs>
                <linearGradient id="journey-line" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0" stopColor="#38bdf8" />
                  <stop offset=".62" stopColor="#a78bfa" />
                  <stop offset="1" stopColor="#fbbf24" />
                </linearGradient>
              </defs>
              <path d={PATH} className={styles.trackGlow} />
              <path d={PATH} className={styles.track} stroke="url(#journey-line)" />
              <path d={PATH} className={styles.trackDash} />
            </svg>
            {GRADES.map((g, i) => {
              const s = stageOf(g);
              return (
                <button
                  key={g}
                  type="button"
                  className={styles.node}
                  style={{ ...pct(POINTS[i]), "--tone": s.tone } as CSSProperties}
                  data-stage={s.id === stage.id || undefined}
                  aria-pressed={g === grade}
                  aria-label={t("landing.journeyClass", { n: n(g) })}
                  onClick={() => setGrade(g)}
                >
                  {n(g)}
                </button>
              );
            })}
            <span className={styles.rocket} style={pct(marker)} aria-hidden="true">
              <Rocket size={18} />
            </span>
            {STAGES.map((s) => {
              const first = POINTS[GRADES.indexOf(s.classes[0])];
              return (
                <span key={s.id} className={styles.stageTag} style={{ ...pct(first), "--tone": s.tone } as CSSProperties} data-on={s.id === stage.id || undefined} aria-hidden="true">
                  {t(s.label)}
                </span>
              );
            })}
          </div>

          {/* phones: the classes as a row of chips instead of the path */}
          <div ref={chipRow} className={styles.chips} role="group" aria-label={t("landing.journeyChooseClass")}>
            {stage.classes.map((g) => (
              <button key={g} type="button" aria-pressed={g === grade} onClick={() => setGrade(g)}>
                {t("landing.journeyClass", { n: n(g) })}
              </button>
            ))}
          </div>

          <div className={styles.card}>
            <div key={grade} className={styles.cardHead}>
              <div>
                <span>{t(stage.label)}</span>
                <strong>{t("landing.journeyClass", { n: n(grade) })}</strong>
              </div>
              <small>{t("landing.journeySubjects", { n: n(subjects.length) })}</small>
            </div>

            <p className={styles.label}>{t("landing.journeyPickSubject")}</p>
            <div className={styles.subjects}>
              {subjects.map((s) => (
                <button key={s.id} type="button" aria-pressed={s.id === subject.id} onClick={() => setSubjectId(s.id)}>
                  <s.icon size={15} aria-hidden="true" /> {name(s)}
                </button>
              ))}
            </div>

            <div key={`${grade}-${subject.id}`} className={styles.lesson}>
              <span className={styles.lessonIcon} aria-hidden="true">
                <BookOpenCheck size={20} />
              </span>
              <div>
                <p className={styles.label}>{t("landing.journeyFirstLesson")}</p>
                <h3>{name(topic)}</h3>
                <ul>
                  {STEPS.map((k, i) => (
                    <li key={k} data-done={i < ticked || undefined}>
                      <span aria-hidden="true">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      {t(k)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Link href={href} className={styles.cta}>
              {t("landing.journeyCta")} <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <p className={styles.note}>{t("landing.journeyNote")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
