"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { hashClaim } from "@/lib/claims/hash";
import { humanMessage } from "@/lib/claims/messages";
import {
  MAX_SOURCES,
  validateCaseId,
  validateClaim,
  validateSources,
} from "@/lib/claims/rules";
import { shortHash } from "@/lib/format";

interface DraftResult {
  caseId: string;
  claimHash: string;
  status: string;
  network: string;
}

const EMPTY_SOURCES = ["", ""];

export function ClaimForm() {
  const [caseId, setCaseId] = useState("");
  const [claim, setClaim] = useState("");
  const [sources, setSources] = useState<string[]>(EMPTY_SOURCES);
  const [hash, setHash] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [result, setResult] = useState<DraftResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!claim.trim()) {
      setHash(null);
      return;
    }
    hashClaim(claim).then((value) => {
      if (!cancelled) setHash(value);
    });
    return () => {
      cancelled = true;
    };
  }, [claim]);

  const filledSources = useMemo(
    () => sources.map((value) => value.trim()).filter(Boolean),
    [sources],
  );

  const liveErrors = useMemo(() => {
    const found: Record<string, string> = {};
    if (caseId) {
      const check = validateCaseId(caseId);
      if (!check.ok) found.caseId = humanMessage(check.code);
    }
    if (claim) {
      const check = validateClaim(claim);
      if (!check.ok) found.claim = humanMessage(check.code);
    }
    if (filledSources.length) {
      const check = validateSources(filledSources);
      if (!check.ok) found.sources = humanMessage(check.code);
    }
    return found;
  }, [caseId, claim, filledSources]);

  const setSourceAt = useCallback((index: number, value: string) => {
    setSources((current) => current.map((item, i) => (i === index ? value : item)));
  }, []);

  const removeSourceAt = useCallback((index: number) => {
    setSources((current) => current.filter((_, i) => i !== index));
  }, []);

  const submit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setFailure("");
      setResult(null);

      const problems: Record<string, string> = {};
      const idCheck = validateCaseId(caseId);
      if (!idCheck.ok) problems.caseId = humanMessage(idCheck.code);
      const claimCheck = validateClaim(claim);
      if (!claimCheck.ok) problems.claim = humanMessage(claimCheck.code);
      const sourceCheck = validateSources(filledSources);
      if (!sourceCheck.ok) problems.sources = humanMessage(sourceCheck.code);

      if (Object.keys(problems).length) {
        setErrors(problems);
        return;
      }
      setErrors({});

      setBusy(true);
      try {
        const response = await fetch("/api/cases", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            caseId: caseId.trim(),
            claim,
            sources: filledSources,
          }),
        });
        const payload = await response.json();
        if (!response.ok) {
          setFailure(payload.message || "The draft could not be saved.");
          return;
        }
        setResult(payload);
        setCaseId("");
        setClaim("");
        setSources(EMPTY_SOURCES);
        setHash(null);
      } catch {
        setFailure("The reader could not reach its own database.");
      } finally {
        setBusy(false);
      }
    },
    [caseId, claim, filledSources],
  );

  return (
    <div className="certificate grain relative p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-rule pb-4">
        <div>
          <span className="field-label">Form 01 — claim for registration</span>
          <p className="mt-1 font-display text-xl font-bold">Draft a claim</p>
        </div>
        <div className="text-right">
          <span className="field-label">Claim digest</span>
          <p className="mt-1 font-mono text-[0.78rem] text-ink-soft">
            {hash ? shortHash(hash, 16) : "computed as you type"}
          </p>
        </div>
      </div>

      <form onSubmit={submit} noValidate className="space-y-6">
        <div>
          <label htmlFor="case-id" className="field-label">
            Case identifier
          </label>
          <input
            id="case-id"
            value={caseId}
            onChange={(event) => setCaseId(event.target.value)}
            placeholder="lower-case, dash-separated, unique"
            className="mt-2 w-full border-b border-rule-strong bg-transparent pb-2 font-mono text-[0.95rem] text-ink placeholder:text-ink-faint/70 focus:border-verify focus:outline-none"
            autoComplete="off"
          />
          {errors.caseId ? (
            <p className="mt-2 text-sm text-stamp">{errors.caseId}</p>
          ) : null}
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="claim" className="field-label">
              The claim
            </label>
            <span className="tabular text-[0.7rem] text-ink-faint">{claim.length} / 600</span>
          </div>
          <textarea
            id="claim"
            value={claim}
            onChange={(event) => setClaim(event.target.value)}
            rows={3}
            placeholder="One falsifiable sentence, present tense, that a reader with a browser could settle."
            className="mt-2 w-full resize-y border border-rule-strong bg-stock/50 px-3 py-2.5 text-[0.95rem] leading-relaxed text-ink placeholder:text-ink-faint/80 focus:border-verify focus:outline-none"
          />
          {errors.claim ? <p className="mt-2 text-sm text-stamp">{errors.claim}</p> : null}
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="field-label">Source pages</span>
            <span className="tabular text-[0.7rem] text-ink-faint">
              {filledSources.length} / {MAX_SOURCES}
            </span>
          </div>

          <div className="mt-2 space-y-2">
            {sources.map((value, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="w-6 shrink-0 font-mono text-[0.72rem] text-ink-faint">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <input
                  value={value}
                  onChange={(event) => setSourceAt(index, event.target.value)}
                  placeholder="https://official-page.example.com/path"
                  inputMode="url"
                  className="min-w-0 flex-1 border-b border-rule-strong bg-transparent pb-2 font-mono text-[0.88rem] text-ink placeholder:text-ink-faint/70 focus:border-verify focus:outline-none"
                  autoComplete="off"
                />
                {sources.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeSourceAt(index)}
                    aria-label={`Remove source ${index + 1}`}
                    className="shrink-0 px-2 py-1 text-[0.7rem] uppercase tracking-[0.14em] text-ink-faint transition-colors hover:text-stamp"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            ))}
          </div>

          {sources.length < MAX_SOURCES ? (
            <button
              type="button"
              onClick={() => setSources((current) => [...current, ""])}
              className="mt-3 border border-rule-strong px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink-soft transition-colors hover:border-verify hover:text-verify"
            >
              Add another source
            </button>
          ) : null}

          {errors.sources ? <p className="mt-2 text-sm text-stamp">{errors.sources}</p> : null}
        </div>

        {failure ? (
          <p className="border-l-2 border-stamp bg-stamp-wash px-4 py-3 text-sm text-stamp">
            {failure}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-4 border-t border-rule pt-5">
          <button
            type="submit"
            disabled={busy}
            className="bg-ink px-6 py-3 text-[0.74rem] font-semibold uppercase tracking-[0.2em] text-stock transition-colors duration-150 hover:bg-verify disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Checking…" : "Save draft"}
          </button>
          <p className="max-w-[34ch] text-[0.78rem] leading-snug text-ink-soft">
            The draft is checked against the contract&apos;s own input rules before it is stored.
          </p>
        </div>
      </form>

      {result ? (
        <div className="mt-6 border border-verify/40 bg-verify-wash px-5 py-4">
          <span className="field-label field-label-dark">Draft saved</span>
          <p className="mt-2 font-display text-lg font-bold text-verify-deep">
            {result.caseId}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-verify-deep/85">
            Stored on the {result.network} index with digest{" "}
            <span className="font-mono">{shortHash(result.claimHash, 16)}</span>. Registering it
            on chain is the next step.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href={`/case/${encodeURIComponent(result.caseId)}`}
              className="border border-verify px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-verify transition-colors hover:bg-verify hover:text-stock"
            >
              Open the certificate
            </a>
            <a
              href="/guide"
              className="border border-verify/40 px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-verify transition-colors hover:border-verify"
            >
              Read the live guide
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
