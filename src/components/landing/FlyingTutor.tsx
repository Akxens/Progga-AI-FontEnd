"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ProggaBot, type BotMood } from "@/components/brand/ProggaBot";
import styles from "./FlyingTutor.module.css";

const sequence: BotMood[] = ["happy", "idle", "thinking", "happy", "cheer", "idle"];

export function FlyingTutor({ writing }: { writing: boolean }) {
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || writing) return;
    const timer = setInterval(() => setStep(s => (s + 1) % sequence.length), 2600);
    return () => clearInterval(timer);
  }, [reduced, writing]);

  return (
    <div className={styles.scene} aria-hidden="true" data-writing={writing}>
      <div className={styles.grid} />
      <div className={styles.orbit} />
      <svg viewBox="0 0 500 440" className={styles.math} fill="none">
        <defs>
          <linearGradient id="ice" x2=".9" y2="1">
            <stop stopColor="#0061ff" /><stop offset=".43" stopColor="#30deff" /><stop offset=".74" stopColor="#e4faff" /><stop offset="1" stopColor="#9584ff" />
          </linearGradient>
          <linearGradient id="violet" x2=".3" y2="1">
            <stop stopColor="#7556ff" /><stop offset=".6" stopColor="#41adff" /><stop offset="1" stopColor="#b7faff" />
          </linearGradient>
          <linearGradient id="sun">
            <stop stopColor="#ff9c00" /><stop offset=".4" stopColor="#ffdf00" /><stop offset=".58" stopColor="#fff994" /><stop offset="1" stopColor="#ffb000" />
          </linearGradient>
        </defs>
        <g transform="translate(393 76) rotate(-12)" stroke="#83aff8" strokeWidth="3.2" strokeLinecap="round">
          <path className={styles.draw} d="M0 9 Q8 -1 11 12 T23 17 M0 19 C7 22 13 1 22 6 M29 0 C30 -10 41 -7 37 -1 L28 7 H40 M-6 36 Q20 26 52 31" />
        </g>
        <g className={styles.cube} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round">
          <path d="M55 236L80 226L94 232L68 244Z" fill="url(#violet)" />
          <path d="M55 236L68 244L74 268L61 260Z" fill="url(#ice)" />
          <path d="M68 244L94 232L100 255L74 268Z" fill="url(#ice)" />
          <path d="M72 246L91 237L96 253L77 263Z" fill="#b6eaff" opacity=".65" />
        </g>
        <g className={styles.prism} stroke="white" strokeWidth="1" strokeLinejoin="round">
          <path d="M387 289L404 252L428 278Z" fill="url(#violet)" />
          <path d="M404 252L413 254L432 277L428 278Z M387 289L397 292L432 277L428 278Z" fill="url(#ice)" />
          <path d="M396 281L405 261L420 276Z" fill="#92d4ff" opacity=".65" />
        </g>
        <path className={styles.star} fill="url(#sun)" stroke="white" d="M424 169Q427 187 444 189Q427 191 424 209Q421 191 404 189Q421 187 424 169" />
        <path className={styles.rays} stroke="url(#sun)" strokeWidth="7" strokeLinecap="round" d="M76 126L93 129M91 103L104 115M118 94L120 108" />
      </svg>
      <div className={styles.shadow} />
      <Image src="/brand/open-book.webp" width={960} height={320} priority unoptimized alt="" className={styles.book} />
      <div className={styles.pilot}>
        <ProggaBot size={340} float={false} flying mood={writing ? "asking" : sequence[step]} className="h-auto w-full overflow-visible" />
      </div>
    </div>
  );
}
