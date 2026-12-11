import type { ReactNode } from "react";

import { STATUS_MEANINGS, VERDICT_MEANINGS } from "@/lib/claims/rules";
import { titleCase } from "@/lib/format";

export function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="field-label">{children}</span>;
}

export function SectionHeading({
  index,
  title,
  lede,
}: {
  index: string;
  title: string;
  lede?: string;
}) {
  return (
    <header className="mb-7">
      <div className="flex items-baseline gap-4">
        <span className="field-label tabular">{index}</span>
        <span className="h-px flex-1 bg-rule" />
      </div>
      <h2 className="mt-3 text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.02]">{title}</h2>
      {lede ? (
        <p className="mt-3 max-w-[54ch] text-[0.98rem] leading-relaxed text-ink-soft">{lede}</p>
      ) : null}
    </header>
  );
}

const VERDICT_TONE: Record<string, string> = {
  SUPPORTS: "bg-verify-wash text-verify border-verify/35",
  CONTRADICTS: "bg-stamp-wash text-stamp border-stamp/35",
  MIXED: "bg-caution-wash text-caution border-caution/40",
  UNKNOWN: "bg-stock-deep text-ink-soft border-rule-strong",
};

const STATUS_TONE: Record<string, string> = {
  DRAFT: "bg-stock-deep text-ink-soft border-rule-strong",
  REGISTERED: "bg-caution-wash text-caution border-caution/40",
  PENDING: "bg-caution-wash text-caution border-caution/40",
  VERIFIED: "bg-verify-wash text-verify border-verify/35",
  REVOKED: "bg-stamp-wash text-stamp border-stamp/35",
  USABLE: "bg-verify-wash text-verify border-verify/35",
  UNUSABLE: "bg-stamp-wash text-stamp border-stamp/35",
  official: "bg-verify-wash text-verify border-verify/35",
  unlisted: "bg-stock-deep text-ink-soft border-rule-strong",
  SUPPORTS: "bg-verify-wash text-verify border-verify/35",
  CONTRADICTS: "bg-stamp-wash text-stamp border-stamp/35",
  SILENT: "bg-stock-deep text-ink-soft border-rule-strong",
};

export function Chip({
  value,
  tone = "status",
}: {
  value: string;
  tone?: "status" | "verdict" | "source";
}) {
  const palette =
    tone === "verdict" ? VERDICT_TONE[value] : STATUS_TONE[value] ?? "bg-stock-deep text-ink-soft border-rule-strong";
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.16em] ${palette}`}
    >
      {value.replace(/_/g, " ")}
    </span>
  );
}

export function Meaning({ kind, value }: { kind: "verdict" | "status"; value: string }) {
  const table = kind === "verdict" ? VERDICT_MEANINGS : STATUS_MEANINGS;
  const text = table[value];
  if (!text) return null;
  return <p className="mt-2 text-sm leading-relaxed text-ink-soft">{text}</p>;
}

export function ReasonNote({ reason }: { reason: string }) {
  return (
    <p className="mt-3 border-l-2 border-verify/40 pl-4 text-sm leading-relaxed text-ink-soft">
      <span className="field-label mr-2 align-middle">Reason</span>
      {titleCase(reason)}
    </p>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-rule-strong bg-stock/60 px-6 py-10 text-center">
      <p className="font-display text-lg font-bold">{title}</p>
      <p className="mx-auto mt-2 max-w-[46ch] text-sm leading-relaxed text-ink-soft">{body}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function DefinitionRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(9rem,14rem)_1fr] gap-4 border-b border-rule py-3 last:border-b-0">
      <dt className="field-label pt-1">{label}</dt>
      <dd className="min-w-0 text-sm leading-relaxed text-ink">{children}</dd>
    </div>
  );
}
