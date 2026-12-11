"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Copies a value to the clipboard and confirms it in place.
 * The visible label is always human readable; nothing code-shaped is drawn.
 */
export function CopyPill({
  value,
  label,
  mono = false,
}: {
  value: string;
  label?: string;
  mono?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }, [value]);

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : `Copy ${label ?? "value"}`}
      className={`group inline-flex max-w-full items-center gap-2 border border-rule-strong bg-stock px-3 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-ink-soft transition-colors duration-150 hover:border-verify hover:text-verify ${
        mono ? "font-mono normal-case tracking-[0.04em]" : ""
      }`}
    >
      <span className="truncate">{copied ? "Copied" : (label ?? value)}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="h-3.5 w-3.5 shrink-0 opacity-50 transition-opacity group-hover:opacity-100"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      >
        <rect x="5.5" y="5.5" width="8" height="9" />
        <path d="M10.5 5.5v-4h-8v9h3" />
      </svg>
    </button>
  );
}

/**
 * Copies a runnable line to the clipboard without drawing it on the page.
 * The label stays human readable; the line itself never appears in the
 * document, so the reader never shows code-shaped text.
 */
export function CommandButton({ command, label }: { command: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(command);
      setState("copied");
    } catch {
      setState("failed");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1800);
  }, [command]);

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-2 border border-verify bg-verify px-4 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-stock transition-colors duration-150 hover:bg-verify-deep"
    >
      {state === "copied"
        ? "Copied to the clipboard"
        : state === "failed"
          ? "Could not copy"
          : label}
      <span aria-hidden="true" className="text-[0.9em] opacity-70">
        ⧉
      </span>
    </button>
  );
}
