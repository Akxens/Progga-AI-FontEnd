"use client";

import { useState, type PointerEvent } from "react";
import { Move, RotateCcw, TriangleRight } from "lucide-react";
import { useT } from "@/i18n";
import styles from "./GeometryDemo.module.css";

type Side = "a" | "b";
const initial = { a: 3, b: 4 };
const limits = { a: 3.5, b: 5.5 };
const origin = { x: 112, y: 235 };
const unit = 57;

export function GeometryDemo() {
  const { n, t } = useT();
  const [legs, setLegs] = useState(initial);
  const { a, b } = legs;
  const c = Math.hypot(a, b);
  const x = origin.x + b * unit;
  const y = origin.y - a * unit;
  const angle = Math.atan2(a, b);
  const length = Number(c.toFixed(2));

  function update(side: Side, value: number) {
    const limit = limits[side];
    const rounded = Math.max(1, Math.min(limit, Math.round(value * 2) / 2));
    setLegs(prev => ({ ...prev, [side]: rounded }));
  }

  function drag(e: PointerEvent<SVGGElement>, side: Side) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const matrix = e.currentTarget.ownerSVGElement?.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    update(side, side === "a" ? (origin.y - point.y) / unit : (point.x - origin.x) / unit);
  }

  return (
    <div className={styles.board}>
      <div className={styles.bar}>
        <TriangleRight size={17} /> {t("landing.theorem")}
        <button type="button" onClick={() => setLegs(initial)} aria-label={t("landing.reset")} title={t("landing.reset")}>
          <RotateCcw size={16} />
        </button>
      </div>
      <svg className={styles.plot} viewBox="0 0 480 292" role="group" aria-label={t("landing.theorem")}>
        <defs>
          <linearGradient id="arc" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-235" y2="-210">
            <stop stopColor="#9ed7ff" stopOpacity="0" />
            <stop offset="1" stopColor="#9ed7ff" />
          </linearGradient>
          <linearGradient id="plane" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#488bff" stopOpacity=".59" />
            <stop offset="1" stopColor="#2882ff" stopOpacity=".1" />
          </linearGradient>
          <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <path d="M0 0V8" stroke="#89bdff" strokeOpacity=".18" />
          </pattern>
        </defs>
        <g transform={`translate(${origin.x} ${origin.y})`}>
          <path d="M-82 0H342 M0 -222V42" stroke="#a5cfff" strokeOpacity=".56" strokeDasharray="4 5" />
          <path d={`M0 ${-unit * a} A${unit * c / 2} ${unit * c / 2} 0 0 1 ${unit * b} 0`}
            stroke="url(#arc)" strokeDasharray="4 6" strokeOpacity=".58" fill="none" />
          <path d={`M0 0V${-unit * a}L${unit * b} 0Z`} fill="url(#plane)" />
          <path d={`M0 0V${-unit * a}L${unit * b} 0Z`} fill="url(#hatch)" stroke="#69adff" strokeWidth="2" />
          <path d={`M0 ${-unit * a}L${unit * b} 0`} stroke="#def5ff" strokeWidth="2.5" />
          <path d="M0 -18H18V0" fill="none" stroke="#b1d4ff" strokeWidth="1.6" />
          <circle r="4" fill="#bddfff" />
          <text x="-18" y={-unit * a / 2 + 6} textAnchor="end">a = {n(a)}</text>
          <text x={unit * b / 2} y="32" textAnchor="middle">b = {n(b)}</text>
          <text transform={`translate(${unit * b / 2} ${-unit * a / 2}) rotate(${angle * 180 / Math.PI})`}
            textAnchor="middle" y="-14" fill="white">c {length === c ? "=" : "≈"} {n(length)}</text>
        </g>
        {(["a", "b"] as const).map(side => (
          <g key={side} role="slider" tabIndex={0} className={styles.handle}
            transform={side === "a" ? `translate(${origin.x} ${y})` : `translate(${x} ${origin.y})`}
            aria-label={side === "a" ? t("landing.height") : t("landing.base")}
            aria-orientation={side === "a" ? "vertical" : "horizontal"}
            aria-valuemin={1} aria-valuemax={limits[side]} aria-valuenow={legs[side]}
            onPointerDown={e => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={e => drag(e, side)}
            onKeyDown={e => {
              const change: Record<string, number> = { ArrowUp: .5, ArrowRight: .5, ArrowDown: -.5, ArrowLeft: -.5, Home: -6, End: 6 };
              if (!(e.key in change)) return;
              e.preventDefault();
              update(side, legs[side] + change[e.key]);
            }}>
            <circle r="26" fill="transparent" />
            <circle r="15" fill="#60cdff" opacity=".22" />
            <circle r="7" fill="#58cfff" stroke="white" strokeWidth="2.5" />
          </g>
        ))}
      </svg>
      <div className={styles.readout}>
        <span aria-live="polite">c² = {n(a)}² + {n(b)}² = {n(a * a + b * b)}</span>
        <small><Move size={14} />{t("landing.drag")}</small>
      </div>
    </div>
  );
}
