"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { humanMessage } from "@/lib/claims/messages";

type Action = "register" | "verify" | "revoke";

/**
 * Sends one write for the case currently on screen.
 * Disabled with an explanation whenever the reader cannot write.
 */
export function CaseActions({
  caseId,
  status,
  canRegister,
  canVerify,
  actionError,
}: {
  caseId: string;
  status: string;
  canRegister: boolean;
  canVerify: boolean;
  actionError: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  const act = useCallback(
    async (action: Action) => {
      setBusy(true);
      setFailed(false);
      setMessage("");
      try {
        const response = await fetch(`/api/cases/${encodeURIComponent(caseId)}/action`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
        const payload = await response.json();
        if (!response.ok) {
          setFailed(true);
          setMessage(payload.message || "That action could not be sent.");
          return;
        }
        setMessage(payload.message || "Sent.");
        router.refresh();
      } catch {
        setFailed(true);
        setMessage("That action could not be sent.");
      } finally {
        setBusy(false);
      }
    },
    [caseId, router],
  );

  const blocked = Boolean(actionError);

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {canRegister ? (
          <button
            type="button"
            onClick={() => act("register")}
            disabled={busy || blocked}
            className="bg-ink px-5 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-stock transition-colors duration-150 hover:bg-verify disabled:cursor-not-allowed disabled:opacity-45"
          >
            {busy ? "Sending…" : "Register on chain"}
          </button>
        ) : null}
        {canVerify ? (
          <button
            type="button"
            onClick={() => act("verify")}
            disabled={busy || blocked}
            className="bg-verify px-5 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-stock transition-colors duration-150 hover:bg-verify-deep disabled:cursor-not-allowed disabled:opacity-45"
          >
            {busy ? "Sending…" : "Run verification"}
          </button>
        ) : null}
        {status !== "REVOKED" && canVerify ? (
          <button
            type="button"
            onClick={() => act("revoke")}
            disabled={busy || blocked}
            className="border border-rule-strong px-5 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ink-soft transition-colors duration-150 hover:border-stamp hover:text-stamp disabled:cursor-not-allowed disabled:opacity-45"
          >
            {busy ? "Sending…" : "Revoke"}
          </button>
        ) : null}
      </div>

      {blocked && actionError ? (
        <p className="mt-4 border-l-2 border-caution bg-caution-wash px-4 py-3 text-sm leading-relaxed text-caution">
          {humanMessage(actionError)}
        </p>
      ) : null}

      {message ? (
        <p
          className={`mt-4 border-l-2 px-4 py-3 text-sm leading-relaxed ${
            failed ? "border-stamp bg-stamp-wash text-stamp" : "border-verify bg-verify-wash text-verify-deep"
          }`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
