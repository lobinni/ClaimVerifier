"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import type { SourceEvidence } from "@/lib/chain/reads";
import { humanMessage } from "@/lib/claims/messages";
import { absoluteTime, shortHash } from "@/lib/format";

import { CaseActions } from "./CaseActions";
import { CopyPill } from "./CopyPill";
import { EvidenceTable } from "./EvidenceTable";
import { Stamp } from "./Stamp";
import { Timeline, type TimelineEntry } from "./Timeline";
import { Chip, EmptyState, Meaning, ReasonNote } from "./ui";

interface CasePayload {
  ok: boolean;
  message?: string;
  caseId: string;
  claim: string;
  sources: string[];
  status: string;
  verdict: string | null;
  reason: string | null;
  evidence: SourceEvidence[];
  network: string;
  txHash: string | null;
  submitter: string | null;
  claimHash: string | null;
  registeredLocally: boolean;
  onChain: boolean;
  chainMessage: string | null;
  canRegister: boolean;
  canVerify: boolean;
  actionError: string | null;
  events: TimelineEntry[];
}

function Skeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Reading the case">
      <div className="h-4 w-40 animate-pulse bg-stock-deep" />
      <div className="h-16 w-full animate-pulse bg-stock-deep" />
      <div className="h-4 w-2/3 animate-pulse bg-stock-deep" />
      <div className="h-40 w-full animate-pulse bg-stock-deep" />
    </div>
  );
}

export function CaseView({ caseId }: { caseId: string }) {
  const [payload, setPayload] = useState<CasePayload | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const load = useCallback(() => setReload((value) => value + 1), []);

  useEffect(() => {
    let cancelled = false;
    setError("");
    fetch(`/api/cases/${encodeURIComponent(caseId)}`)
      .then(async (response) => {
        const body = await response.json();
        if (cancelled) return;
        if (!response.ok) {
          setError(body.message || "That case could not be read.");
          return;
        }
        setPayload(body);
      })
      .catch(() => {
        if (!cancelled) setError("That case could not be read.");
      });
    return () => {
      cancelled = true;
    };
  }, [caseId, reload]);

  if (error) {
    return (
      <EmptyState
        title="No such case"
        body={error}
        action={
          <Link
            href="/#verify"
            className="border border-ink px-5 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-stock"
          >
            Back to the console
          </Link>
        }
      />
    );
  }

  if (!payload) return <Skeleton />;

  const usable = payload.evidence.filter((item) => item.status === "USABLE").length;
  const official = payload.evidence.filter((item) => item.host_trust === "official").length;

  return (
    <article className="certificate grain relative p-6 sm:p-10">
      <div className="flex flex-wrap items-start justify-between gap-6 border-b border-rule pb-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="field-label">Certificate</span>
            <span className="h-px w-10 bg-rule-strong" />
            <Chip value={payload.status} />
            {payload.verdict ? <Chip value={payload.verdict} tone="verdict" /> : null}
          </div>

          <p className="mt-4 font-mono text-[0.86rem] text-ink-soft">{payload.caseId}</p>

          <h1 className="mt-3 max-w-[24ch] text-[clamp(1.7rem,3.4vw,2.7rem)] leading-[1.06]">
            {payload.claim}
          </h1>

          {payload.verdict ? <Meaning kind="verdict" value={payload.verdict} /> : null}
          {payload.reason ? <ReasonNote reason={payload.reason} /> : null}
        </div>

        {payload.verdict ? <Stamp verdict={payload.verdict} /> : null}
      </div>

      <dl className="grid gap-x-10 border-b border-rule py-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="border-b border-rule py-2 sm:border-b-0">
          <dt className="field-label">Registered</dt>
          <dd className="mt-1.5 text-ink">{payload.registeredLocally ? "at this desk" : "elsewhere"}</dd>
        </div>
        <div className="border-b border-rule py-2 sm:border-b-0">
          <dt className="field-label">On chain</dt>
          <dd className="mt-1.5 text-ink">{payload.onChain ? payload.network : "not yet"}</dd>
        </div>
        <div className="border-b border-rule py-2 sm:border-b-0">
          <dt className="field-label">Pages read</dt>
          <dd className="mt-1.5 tabular text-ink">
            {usable} of {payload.sources.length} · {official} official
          </dd>
        </div>
        <div className="py-2">
          <dt className="field-label">Digest</dt>
          <dd className="mt-1.5 font-mono text-[0.8rem] text-ink">
            {payload.claimHash ? shortHash(payload.claimHash, 14) : "—"}
          </dd>
        </div>
      </dl>

      {payload.chainMessage ? (
        <p className="mt-5 border-l-2 border-caution bg-caution-wash px-4 py-3 text-sm leading-relaxed text-caution">
          {payload.chainMessage}
        </p>
      ) : null}

      <div className="mt-6">
        <CaseActions
          caseId={payload.caseId}
          status={payload.status}
          canRegister={payload.canRegister}
          canVerify={payload.canVerify}
          actionError={payload.actionError}
        />
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-baseline gap-4">
          <span className="field-label">Evidence</span>
          <span className="h-px flex-1 bg-rule" />
        </div>
        <EvidenceTable sources={payload.evidence} />
        {payload.evidence.length === 0 ? (
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Verification has not been run yet, so no page has been read.
          </p>
        ) : null}
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="mb-4 flex items-baseline gap-4">
            <span className="field-label">Activity</span>
            <span className="h-px flex-1 bg-rule" />
          </div>
          <Timeline entries={payload.events} />
        </div>

        <div>
          <div className="mb-4 flex items-baseline gap-4">
            <span className="field-label">Record</span>
            <span className="h-px flex-1 bg-rule" />
          </div>
          <dl className="text-sm">
            <div className="grid grid-cols-[9rem_1fr] gap-3 border-b border-rule py-2.5">
              <dt className="field-label pt-0.5">Sources</dt>
              <dd className="space-y-1.5">
                {payload.sources.map((source) => (
                  <a
                    key={source}
                    href={source}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="link-underline block truncate font-mono text-[0.78rem]"
                    title={source}
                  >
                    {source}
                  </a>
                ))}
              </dd>
            </div>
            <div className="grid grid-cols-[9rem_1fr] gap-3 border-b border-rule py-2.5">
              <dt className="field-label pt-0.5">Submitter</dt>
              <dd className="font-mono text-[0.78rem]">
                {payload.submitter ? (
                  <span className="flex flex-wrap items-center gap-3">
                    {payload.submitter.slice(0, 12)}…
                    <CopyPill value={payload.submitter} label="Copy" />
                  </span>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div className="grid grid-cols-[9rem_1fr] gap-3 border-b border-rule py-2.5">
              <dt className="field-label pt-0.5">Last write</dt>
              <dd className="font-mono text-[0.78rem]">
                {payload.txHash ? shortHash(payload.txHash, 14) : "—"}
              </dd>
            </div>
            <div className="grid grid-cols-[9rem_1fr] gap-3 py-2.5">
              <dt className="field-label pt-0.5">Read at</dt>
              <dd className="text-ink-soft">{absoluteTime(new Date())}</dd>
            </div>
          </dl>

          {payload.actionError ? (
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              {humanMessage(payload.actionError)}
            </p>
          ) : null}
        </div>
      </section>
    </article>
  );
}
