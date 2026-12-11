"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { shortAddress, shortHash } from "@/lib/format";

import { CopyPill } from "./CopyPill";
import { DefinitionRow } from "./ui";

interface StatusPayload {
  network: string;
  label: string;
  chainId: number | null;
  explorer: string;
  address: string | null;
  addressSource: string;
  deployed: boolean;
  contract: {
    owner: string;
    cases: number;
    version: string;
    bundle: string;
  } | null;
  contractMessage: string | null;
  localClaims: number;
  signingKeyConfigured: boolean;
}

export function ContractStatusCard() {
  const [status, setStatus] = useState<StatusPayload | null>(null);
  const [failure, setFailure] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/status")
      .then((response) => response.json())
      .then((payload) => {
        if (cancelled) return;
        if (payload.ok === false) {
          setFailure(payload.message || "Status could not be read.");
          return;
        }
        setStatus(payload);
      })
      .catch(() => {
        if (!cancelled) setFailure("Status could not be read.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="certificate grain relative flex h-full flex-col p-6 sm:p-8">
      <div className="mb-5 border-b border-rule pb-4">
        <span className="field-label">Instrument status</span>
        <p className="mt-1 font-display text-xl font-bold">Contract on record</p>
      </div>

      {failure ? (
        <p className="border-l-2 border-stamp bg-stamp-wash px-4 py-3 text-sm text-stamp">
          {failure}
        </p>
      ) : null}

      {!status && !failure ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="h-9 animate-pulse bg-stock-deep" />
          ))}
        </div>
      ) : null}

      {status ? (
        <div className="flex flex-1 flex-col">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center border px-2.5 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.16em] ${
                status.deployed
                  ? "border-verify/35 bg-verify-wash text-verify"
                  : "border-stamp/35 bg-stamp-wash text-stamp"
              }`}
            >
              {status.deployed ? "On record" : "Awaiting deployment"}
            </span>
            <span className="text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">
              {status.deployed ? `reachable on ${status.network}` : "no address published"}
            </span>
          </div>

          <dl className="text-sm">
            <DefinitionRow label="Network">
              <span className="flex flex-wrap items-center gap-3">
                <span>{status.label}</span>
                {status.chainId ? (
                  <span className="tabular text-ink-faint">chain {status.chainId}</span>
                ) : null}
              </span>
            </DefinitionRow>
            <DefinitionRow label="Address">
              <span className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[0.82rem]">
                  {status.address ? shortAddress(status.address, 10) : "not published"}
                </span>
                {status.address ? <CopyPill value={status.address} label="Copy address" /> : null}
              </span>
            </DefinitionRow>
            <DefinitionRow label="Contract version">
              {status.contract ? status.contract.version : "—"}
            </DefinitionRow>
            <DefinitionRow label="Evidence bundle">
              {status.contract ? status.contract.bundle : "—"}
            </DefinitionRow>
            <DefinitionRow label="Cases on chain">
              <span className="tabular">
                {status.contract ? status.contract.cases : "—"}
              </span>
            </DefinitionRow>
            <DefinitionRow label="Cases at this desk">
              <span className="tabular">{status.localClaims}</span>
            </DefinitionRow>
            <DefinitionRow label="Owner">
              {status.contract ? (
                <span className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-[0.82rem]">
                    {shortAddress(status.contract.owner, 10)}
                  </span>
                  <CopyPill value={status.contract.owner} label="Copy owner" />
                </span>
              ) : (
                "—"
              )}
            </DefinitionRow>
            <DefinitionRow label="Writes">
              {status.signingKeyConfigured
                ? "A signing key is configured for this reader."
                : "No signing key is configured, so reads only."}
            </DefinitionRow>
          </dl>

          {status.contractMessage ? (
            <p className="mt-4 border-l-2 border-caution bg-caution-wash px-4 py-3 text-sm leading-relaxed text-caution">
              {status.contractMessage}
            </p>
          ) : null}

          <div className="mt-auto flex flex-wrap gap-3 pt-6">
            <Link
              href="/deployments"
              className="border border-ink px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-ink hover:text-stock"
            >
              Deployment records
            </Link>
            <Link
              href="/guide"
              className="border border-rule-strong px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink-soft transition-colors hover:border-verify hover:text-verify"
            >
              Live testing guide
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
