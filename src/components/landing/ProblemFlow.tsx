"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, BatteryFull, Calculator, Check, FlaskConical, Pause, Play, RotateCcw, Wifi } from "lucide-react";
import { useInView, useReducedMotion } from "framer-motion";
import { ProggaMark } from "@/components/brand/Logo";
import { useT } from "@/i18n";
import styles from "./ProblemFlow.module.css";

const lessons = {
  math: {
    question: "landing.demoQ",
    steps: [
      ["landing.subtract", "landing.m1", "landing.a1", "landing.r1", "landing.hint1"],
      ["landing.divide", "landing.m2", "landing.a2", "landing.r2", "landing.hint2"],
      ["landing.verify", "landing.m3", "landing.a3", "landing.r3", "landing.hint3"],
    ],
  },
  science: {
    question: "landing.sky",
    steps: [
      ["landing.light", "landing.s1", "landing.b1", "landing.fLight", "landing.hLight"],
      ["landing.waves", "landing.s2", "landing.b2", "landing.fWaves", "landing.hWaves"],
      ["landing.scatter", "landing.s3", "landing.b3", "landing.fScatter", "landing.hScatter"],
    ],
  },
} as const;

type Topic = keyof typeof lessons;
type Phase = "prompt" | "typing" | "sent" | "feedback";

function matches(topic: Topic, index: number, text: string) {
  const value = text.toLowerCase().trim().replace(/[০-৯]/g, c => String("০১২৩৪৫৬৭৮৯".indexOf(c))).replace(/[।.!?]+$/, "");
  if (topic === "math") {
    return [["15", "3x=15", "20-5=15"], ["5", "x=5", "15÷3=5"], ["20", "20=20", "3×5+5=20"]][index].includes(value.replace(/\s/g, "").replace("*", "×"));
  }
  return index === 0
    ? /^(many( colou?rs)?|several( colou?rs)?|multiple( colou?rs)?|অনেক(গুলো)?( রং)?|বহু রং)$/.test(value)
    : /^(blue( light)?|নীল( আলো)?)$/.test(value);
}

export function ProblemFlow() {
  const { ui } = useT();
  const [topic, setTopic] = useState<Topic>("math");
  return <ChatPreview key={topic + ui} topic={topic} switchTopic={setTopic} />;
}

function ChatPreview({ topic, switchTopic }: { topic: Topic; switchTopic: (t: Topic) => void }) {
  const { t, n } = useT();
  const reduced = useReducedMotion();
  const tablet = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const visible = useInView(tablet, { amount: .45 });
  const [play, setPlay] = useState<boolean | null>(null);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("prompt");
  const [typed, setTyped] = useState("");
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const { question, steps } = lessons[topic];
  const current = steps[index];
  const playing = play ?? !reduced;
  const done = index === steps.length - 1 && phase === "feedback";
  const canReply = phase === "prompt" || phase === "typing";
  const example = t(current[2]);

  function goTo(i: number, auto: boolean, preserve = false) {
    setIndex(i);
    setTyped("");
    setPhase("prompt");
    setPlay(auto);
    setDraft("");
    if (!preserve) setAnswers({});
    setHint(false);
  }

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [index, phase, hint]);

  useEffect(() => {
    if (phase !== "typing" || !playing || !visible) return;
    // Segment by grapheme so Bengali vowel signs stay with their letters.
    const parts = typeof Intl.Segmenter === "function"
      ? Array.from(new Intl.Segmenter().segment(example), part => part.segment)
      : [example];
    setTyped("");
    const timer = window.setInterval(() => {
      const next = parts.shift() ?? "";
      setTyped(previous => previous + next);
      if (!parts.length) window.clearInterval(timer);
    }, Math.min(220, 1000 / parts.length));
    return () => window.clearInterval(timer);
  }, [phase, playing, visible, example]);

  useEffect(() => {
    if (!playing || !visible) return;
    const wait = { prompt: 3800, typing: 1400, sent: 900, feedback: done ? 6500 : 3800 };
    const timer = window.setTimeout(() => {
      if (phase === "prompt") setPhase("typing");
      if (phase === "typing") setPhase("sent");
      if (phase === "sent") setPhase("feedback");
      if (phase === "feedback") goTo(done ? 0 : index + 1, true, !done);
    }, wait[phase]);
    return () => clearTimeout(timer);
  }, [playing, visible, phase, done, index]);

  function submit() {
    if (!draft.trim()) return;
    if (!matches(topic, index, draft)) {
      setHint(true);
      return;
    }
    setAnswers(prev => ({ ...prev, [index]: draft.trim() }));
    setDraft("");
    setHint(false);
    if (index === steps.length - 1) setPhase("feedback");
    else goTo(index + 1, false, true);
  }

  return (
    <div className={styles.flow}>
      <div>
        <span className={styles.label}>{t("landing.howEyebrow")}</span>
        <h2>{t("landing.flowTitle")}</h2>
        <p>{t("landing.flowBody")}</p>
        <div className={styles.tabs}>
          <button aria-pressed={topic === "math"} onClick={() => switchTopic("math")}><Calculator size={16} />{t("landing.mathDemo")}</button>
          <button aria-pressed={topic === "science"} onClick={() => switchTopic("science")}><FlaskConical size={16} />{t("landing.scienceDemo")}</button>
        </div>
        <ol className={styles.steps}>
          {steps.map(([title], i) => (
            <li key={title}>
              <button aria-current={i === index ? "step" : undefined} onClick={() => goTo(i, false)}>
                <span>{i < index || done ? <Check size={16} /> : n(i + 1)}</span>
                {t(title)}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className={styles.tablet} ref={tablet}>
        <div className={styles.status} aria-hidden="true">
          <span>9:41</span>
          <Wifi size={13} strokeWidth={2.6} />
          <BatteryFull size={19} />
        </div>
        <div className={styles.bar}>
          <ProggaMark size={34} />
          <div><strong>Progga AI</strong><small>{t("landing.preview")}</small></div>
          <button aria-label={t("landing.replay")} title={t("landing.replay")} onClick={() => goTo(0, true)}><RotateCcw size={16} /></button>
          <button aria-label={t(playing ? "landing.pause" : "landing.play")} onClick={() => {
            setPlay(!playing);
            setDraft("");
            setHint(false);
          }}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
        </div>
        <div className={styles.progress}>{done ? t("landing.finished") : t("landing.flowStep", { step: index + 1 })}</div>
        <div ref={log} role="log" aria-live={playing ? "off" : "polite"} className={styles.messages}>
          <div className={styles.user}>{t(question)}</div>
          {steps.slice(0, index + 1).map(([title, prompt, answer, feedback], i) => (
            <div key={title} className={styles.turn}>
              <div className={styles.bot}>{t(prompt)}</div>
              {(i < index || !canReply) && <div className={styles.user}>{answers[i] || t(answer)}</div>}
              {(i < index || phase === "feedback") && <div className={styles.correct}><Check size={16} />{t(feedback)}</div>}
            </div>
          ))}
          {hint && <div className={styles.bot}>{t(current[4])}</div>}
        </div>
        <form className={styles.input} onSubmit={e => { e.preventDefault(); submit(); }}>
          <input
            disabled={!canReply}
            aria-label={t("landing.reply")}
            placeholder={done ? t("landing.finished") : t("landing.reply")}
            value={phase === "typing" ? typed : draft}
            onFocus={() => { setPlay(false); setPhase("prompt"); }}
            onChange={e => { setDraft(e.target.value); setPlay(false); setPhase("prompt"); setHint(false); }}
            maxLength={64}
          />
          <button type="submit" disabled={!draft.trim() || !canReply} aria-label={t("session.send")}><ArrowUp size={19} /></button>
        </form>
      </div>
    </div>
  );
}
