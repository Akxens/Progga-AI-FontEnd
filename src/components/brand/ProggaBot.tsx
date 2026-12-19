"use client";

import { useId } from "react";
import { SKIN_PALETTES } from "@/lib/skins";
import type { Palette } from "@/lib/types";
import styles from "./ProggaBot.module.css";

export type BotMood = "idle" | "talking" | "asking" | "thinking" | "happy" | "cheer" | "oops";

interface Props {
  mood?: BotMood;
  palette?: Palette;
  size?: number;
  float?: boolean;
  flying?: boolean;
  className?: string;
}

// Coordinates follow the visor in the original 1448 × 1086 render.
const poses = {
  idle:     { tilt: 0,  mouth: "M726 455 Q776 495 826 455" },
  happy:    { tilt: -3, mouth: "M710 446 Q776 522 842 446" },
  talking:  { tilt: 0,  mouth: "M720 445 Q776 457 832 445 Q776 534 720 445Z" },
  thinking: { tilt: -5, mouth: "M750 467 Q782 455 814 462" },
  asking:   { tilt: 6,  mouth: "M755 469 A23 26 0 1 0 801 469 A23 26 0 1 0 755 469" },
  cheer:    { tilt: 0,  mouth: "M700 439 Q776 541 852 439" },
  oops:     { tilt: -5, mouth: "M729 482 Q776 436 823 482" },
};

function Expression({ mood, id }: { mood: BotMood; id: string }) {
  const happy = mood === "happy" || mood === "cheer";
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      {[640, 913].map((x, i) => (
        <g key={x} transform={`translate(${x} 358) scale(${i ? .91 : 1} 1)`}>
          <g className={mood === "thinking" ? styles.scan : styles.blink}>
            <ellipse rx="141" ry="144" stroke="none" fill={`url(#${id}-halo)`} />
            {happy ? (
              <path d="M-48 19 C-43 -55 43 -55 48 19" strokeWidth="39" />
            ) : (
              <rect x="-33" y="-58" width="66" height="116" rx="33" fill="currentColor" stroke="none" />
            )}
          </g>
          {(mood === "oops" || (mood === "asking" && i === 1)) && (
            <path d="M-44 -91 Q0 -113 44 -91" transform={`rotate(${i ? 18 : -18} 0 -91)`} strokeWidth="18" />
          )}
        </g>
      ))}
      <path className={mood === "talking" ? styles.speak : undefined} d={poses[mood].mouth} strokeWidth="23" />
    </g>
  );
}

export function ProggaBot({ mood = "idle", palette = SKIN_PALETTES.classic, size = 160, float = true, flying = false, className }: Props) {
  const id = useId().replace(/:/g, "");
  const classic = palette.body.toLowerCase() === SKIN_PALETTES.classic.body.toLowerCase();
  const glow = classic ? palette.body : palette.eye;
  const core = classic ? "#b5eaff" : palette.eye;
  return (
    <svg viewBox="181 -50 1086 1216" width={size} height={size * 1.12} className={className}
      role="img" aria-label={`Progga the robot, ${mood}`}>
      <defs>
        <radialGradient id={id + "-shadow"}>
          <stop stopColor="#18294a" stopOpacity=".28" />
          <stop offset="1" stopColor="#18294a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + "-halo"}>
          <stop stopColor={glow} stopOpacity=".55" />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>
        <filter id={id + "-bloom"} x="-40%" y="-70%" width="180%" height="240%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
        <filter id={id + "-skin"} colorInterpolationFilters="sRGB">
          {classic ? (
            // Map the warm metal to blue while preserving neutral whites and blacks.
            <feColorMatrix values=".1 0 .9 0 0
                                    0 .85 .15 0 0
                                    1 0 0 0 0
                                    0 0 0 1 0" />
          ) : (
            <>
              <feFlood floodColor={palette.body} floodOpacity=".72" />
              <feComposite in2="SourceGraphic" operator="in" />
              <feBlend in2="SourceGraphic" mode="multiply" />
            </>
          )}
        </filter>
        {flying && (
          <>
            {/* Shoulder seams in the shell's coordinate system. Rotate each arm about its socket. */}
            <clipPath id={id + "-left"}><path d="M181 637H475L514 639L525 725L473 801V1086H181Z" /></clipPath>
            <clipPath id={id + "-right"}><path d="M1267 638H925L910 752L948 805V1086H1267Z" /></clipPath>
            <clipPath id={id + "-body"}><path d="M181 0H1267V638H925L910 752L948 805V1086H473V801L525 725L514 639L475 637H181Z" /></clipPath>
          </>
        )}
        <image id={id + "-shell"} href="/brand/progga-shell.webp" x="181" y="0" width="1086" height="1086" filter={`url(#${id}-skin)`} />
        <g id={id + "-face"}>
          <Expression mood={mood} id={id} />
        </g>
      </defs>
      {!flying && <ellipse cx="718" cy="1110" rx="338" ry="52" fill={`url(#${id}-shadow)`} />}
      <g className={mood === "cheer" ? styles.jump : float ? styles.hovering : undefined}>
        <g className={styles.pose} transform={`rotate(${poses[mood].tilt} 724 535)`}>
          {flying && (
            <>
              <use href={`#${id}-shell`} className={styles.leftArm} clipPath={`url(#${id}-left)`} />
              <use href={`#${id}-shell`} className={styles.rightArm} clipPath={`url(#${id}-right)`} />
            </>
          )}
          <use href={`#${id}-shell`} clipPath={flying ? `url(#${id}-body)` : undefined} />
          <use href={`#${id}-face`} color={glow} stroke={glow} filter={`url(#${id}-bloom)`} />
          <use href={`#${id}-face`} color={core} stroke={core} />
        </g>
        {mood === "thinking" && [0, 1, 2].map(i => (
          <circle key={i} className={styles.dot} style={{ animationDelay: `${i * .15}s` }}
            cx={1055 + i * 68} cy={104 - i * 28} r={20 + i * 4} fill={glow} stroke="white" strokeWidth="7" />
        ))}
        {mood === "asking" && (
          <g className={styles.question}>
            <circle cx="1132" cy="113" r="94" fill="#142135" stroke="white" strokeWidth="12" />
            <path d="M1100 89 C1100 40 1182 49 1162 94 Q1158 103 1131 122" fill="none" stroke={core} strokeWidth="23" strokeLinecap="round" />
            <circle cx="1131" cy="160" r="14" fill={core} />
          </g>
        )}
        {mood === "cheer" && (
          <path className={styles.star} fill={glow} d="M1110 22Q1120 121 1208 130Q1120 141 1110 239Q1098 141 1010 130Q1098 121 1110 22Z" />
        )}
      </g>
    </svg>
  );
}
