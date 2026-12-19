"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useState } from "react";
import { useT } from "@/i18n";
import styles from "./PoweredBy.module.css";

// Wordmark dimensions preserve each SVG's viewBox at a similar optical height.
// @lobehub/icons-static-svg 1.107.0 — see public/brand/providers/LICENSE.txt.
const providers = [
  { name: "Gemma 4", icon: "gemma-color", text: "gemma-text", width: 82, height: 19 },
  { name: "NVIDIA", icon: "nvidia-color", text: "nvidia-text", width: 79, height: 17 },
  { name: "Qwen", icon: "qwen-color", text: "qwen-text", width: 74, height: 21 },
  { name: "Google", text: "google-brand-color", width: 83, height: 26 },
  { name: "Microsoft", icon: "microsoft-color", text: "microsoft-text", width: 90, height: 20 },
  { name: "OpenAI", icon: "openai", text: "openai-text", width: 79, height: 22 },
  { name: "Anthropic", text: "anthropic-text", width: 121, height: 16 },
];

function Logos({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul className={styles.logos} aria-hidden={duplicate}>
      {providers.map(({ name, icon, text, width, height }) => (
        <li key={name}>
          {icon && <Image src={`/brand/providers/${icon}.svg`} width={26} height={26} alt="" unoptimized />}
          <Image src={`/brand/providers/${text}.svg`} width={width} height={height} alt={name} unoptimized />
          {name === "Gemma 4" && <span aria-hidden="true">4</span>}
        </li>
      ))}
    </ul>
  );
}

export function PoweredBy() {
  const { t } = useT();
  const [paused, setPaused] = useState(false);
  return (
    <section className={styles.strip} aria-label={t("landing.poweredBy")}>
      <div className={styles.row}>
        <span className={styles.label}>{t("landing.poweredBy")}</span>
        <div className={styles.window}>
          <div className={styles.track} data-paused={paused}>
            <Logos />
            <Logos duplicate />
          </div>
        </div>
        <button type="button" onClick={() => setPaused(!paused)}
          aria-label={t(paused ? "landing.playLogos" : "landing.pauseLogos")}>
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
    </section>
  );
}
