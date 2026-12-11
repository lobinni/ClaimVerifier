"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

import type { SourceEvidence } from "@/lib/chain/reads";
import { humanMessage } from "@/lib/claims/messages";

import { Chip, Meaning, ReasonNote } from "./ui";

interface ConsoleResult {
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
  registeredLocally: boolean;
  canVerify: boolean;
  canRegister: boolean;
  actionError: string | null;
  actionBusy: boolean;
}

export function VerificationConsole() {
  const [caseId, setCaseId] = useState("");
  const [result, setResult] = useState<ConsoleResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionState, setActionState] = useState("");

  const lookup = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setError("");
      setResult(null);
      setActionState("");
      const id = caseId.trim();
      if (!id) {
        setError("Enter a case identifier to look up.");
        return;
      }
      setBusy(true);
      try {
        const response = await fetch(`/api/cases/${encodeURIComponent(id)}`);
        const payload = await response.json();
        if (!response.ok) {
          setError(payload.message || "That case could not be read.");
          return;
        }
        setResult(payload);
      } catch {
        setError("The reader could not reach its own database.");
      } finally {
        setBusy(false);
      }
    },
    [caseId],
  );

  const act = useCallback(
    async (action: "register" | "verify" | "revoke") => {
      if (!result) return;
      setActionState("");
      setBusy(true);
      try {
        const response = await fetch(`/api/cases/${encodeURIComponent(result.caseId)}/action`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
        const payload = await response.json();
        if (!response.ok) {
          setActionState(payload.message || "That action could not be sent.");
          return;
        }
        setActionState(payload.message || "Sent. The reader will refresh shortly.");
        const refreshed = await fetch(`/api/cases/${encodeURIComponent(result.caseId)}`);
        if (refreshed.ok) setResult(await refreshed.json());
      } catch {
        setActionState("The action could not be sent.");
      } finally {
        setBusy(false);
      }
    },
    [result],
  );

  return (
    <div className="certificate grain relative p-6 sm:p-8">
      <div className="mb-5 border-b border-rule pb-4">
        <span className="field-label">Form 02 — verification console</span>
        <p className="mt-1 font-display text-xl font-bold">Read a verdict</p>
      </div>

      <form onSubmit={lookup} className="flex flex-wrap items-end gap-3">
        <div className="min-w-[16rem] flex-1">
          <label htmlFor="lookup" className="field-label">
            Case identifier
          </label>
          <input
            id="lookup"
            value={caseId}
            onChange={(event) => setCaseId(event.target.value)}
            placeholder="the identifier the claim was registered with"
            className="mt-2 w-full border-b border-rule-strong bg-transparent pb-2 font-mono text-[0.95rem] text-ink placeholder:text-ink-faint/70 focus:border-verify focus:outline-none"
            autoComplete="off"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="bg-ink px-6 py-3 text-[0.74rem] font-semibold uppercase tracking-[0.2em] text-stock transition-colors duration-150 hover:bg-verify disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Reading…" : "Read verdict"}
        </button>
      </form>

      {error ? (
        <p className="mt-5 border-l-2 border-stamp bg-stamp-wash px-4 py-3 text-sm text-stamp">
          {error}
        </p>
      ) : null}

      {actionState ? (
        <p className="mt-5 border-l-2 border-verify bg-verify-wash px-4 py-3 text-sm text-verify-deep">
          {actionState}
        </p>
      ) : null}

      {result ? (
        <div className="mt-6 border-t border-rule pt-6">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <Chip value={result.status} />
                {result.verdict ? <Chip value={result.verdict} tone="verdict" /> : null}
                <span className="font-mono text-[0.78rem] text-ink-faint">{result.caseId}</span>
              </div>
              <p className="mt-4 font-display text-[1.35rem] font-bold leading-snug">
                {result.claim}
              </p>
              {result.verdict ? <Meaning kind="verdict" value={result.verdict} /> : null}
              {result.reason ? <ReasonNote reason={result.reason} /> : null}
            </div>
          </div>

          <dl className="mt-5 grid gap-x-8 gap-y-3 border-t border-rule pt-4 text-sm sm:grid-cols-2">
            <div className="flex justify-between gap-3 border-b border-rule pb-2">
              <dt className="field-label">Sources listed</dt>
              <dd className="tabular">{result.sources.length}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-rule pb-2">
              <dt className="field-label">Pages read</dt>
              <dd className="tabular">
                {result.evidence.filter((item) => item.status === "USABLE").length}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-rule pb-2">
              <dt className="field-label">Official standing</dt>
              <dd className="tabular">
                {result.evidence.filter((item) => item.host_trust === "official").length}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-rule pb-2">
              <dt className="field-label">Network</dt>
              <dd className="truncate">{result.network}</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={`/case/${encodeURIComponent(result.caseId)}`}
              className="border border-ink px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-ink hover:text-stock"
            >
              Full certificate
            </Link>
            {result.canRegister ? (
              <button
                type="button"
                onClick={() => act("register")}
                disabled={busy}
                className="border border-verify px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-verify transition-colors hover:bg-verify hover:text-stock disabled:opacity-50"
              >
                Register on chain
              </button>
            ) : null}
            {result.canVerify ? (
              <button
                type="button"
                onClick={() => act("verify")}
                disabled={busy}
                className="border border-verify px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-verify transition-colors hover:bg-verify hover:text-stock disabled:opacity-50"
              >
                Run verification
              </button>
            ) : null}
          </div>

          {result.actionError ? (
            <p className="mt-4 border-l-2 border-caution bg-caution-wash px-4 py-3 text-sm text-caution">
              {humanMessage(result.actionError) || result.actionError}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
