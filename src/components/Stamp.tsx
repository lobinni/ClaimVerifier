"use client";

import { motion, useReducedMotion } from "framer-motion";

const TONE: Record<string, { ink: string; label: string }> = {
  SUPPORTS: { ink: "#1F5F43", label: "SUPPORTS" },
  CONTRADICTS: { ink: "#B4341F", label: "CONTRADICTS" },
  MIXED: { ink: "#8A6A1F", label: "MIXED" },
  UNKNOWN: { ink: "#5C5A4E", label: "UNKNOWN" },
};

/**
 * The inspection stamp. It lands once, with a little impact, and stays.
 */
export function Stamp({
  verdict,
  size = 168,
  animate = true,
}: {
  verdict: string;
  size?: number;
  animate?: boolean;
}) {
  const reduced = useReducedMotion();
  const tone = TONE[verdict] ?? TONE.UNKNOWN;
  const word = tone.label;

  return (
    <motion.div
      initial={animate && !reduced ? { rotate: -26, scale: 1.55, opacity: 0 } : false}
      animate={{ rotate: -7, scale: 1, opacity: 1 }}
      transition={{ duration: 0.34, ease: [0.16, 0.9, 0.3, 1] }}
      style={{ width: size, height: size, color: tone.ink }}
      className="relative shrink-0"
      aria-label={`Verdict: ${word}`}
      role="img"
    >
      <svg viewBox="0 0 200 200" className="h-full w-full">
        <defs>
          <clipPath id="stamp-clip">
            <circle cx="100" cy="100" r="92" />
          </clipPath>
        </defs>
        <g clipPath="url(#stamp-clip)" opacity="0.9">
          <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="5" />
          <circle cx="100" cy="100" r="78" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle
            cx="100"
            cy="100"
            r="70"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="2 5"
          />
          <path
            d="M100 24 L104 34 L114 34 L106 41 L109 51 L100 45 L91 51 L94 41 L86 34 L96 34 Z"
            fill="currentColor"
            opacity="0.85"
          />
          <path
            d="M100 149 L104 159 L114 159 L106 166 L109 176 L100 170 L91 176 L94 166 L86 159 L96 159 Z"
            fill="currentColor"
            opacity="0.85"
          />
          <text
            x="100"
            y="94"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="Fraunces, Georgia, serif"
            fontWeight="900"
            fontSize={word.length > 9 ? 26 : 31}
            letterSpacing="1.5"
          >
            {word}
          </text>
          <line x1="38" y1="108" x2="162" y2="108" stroke="currentColor" strokeWidth="1.4" />
          <text
            x="100"
            y="128"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="Public Sans, Arial, sans-serif"
            fontWeight="600"
            fontSize="11"
            letterSpacing="4.5"
          >
            VERIFIED
          </text>
        </g>
        {/* Slight uneven ink, so the stamp reads as pressed rather than printed. */}
        <circle
          cx="100"
          cy="100"
          r="90"
          fill="none"
          stroke="#F4F1EA"
          strokeWidth="7"
          strokeDasharray="30 210 60 170 90 120"
          opacity="0.5"
        />
      </svg>
    </motion.div>
  );
}
