import { motion, useReducedMotion } from "framer-motion";

import { absoluteTime, shortHash } from "@/lib/format";

export interface TimelineEntry {
  id: string;
  kind: string;
  detail: Record<string, unknown> | null;
  txHash: string | null;
  createdAt: string | Date;
}

const KIND_COPY: Record<string, { title: string; body: string }> = {
  DRAFTED: {
    title: "Drafted at the desk",
    body: "The claim and its sources were written down here and checked against the contract's input rules.",
  },
  REGISTERED: {
    title: "Registered on chain",
    body: "The contract accepted the case and its sources. Nothing has been verified yet.",
  },
  VERIFY_REQUESTED: {
    title: "Verification requested",
    body: "A verification transaction was sent. Validators are fetching and labelling the pages.",
  },
  VERIFIED: {
    title: "Verdict recorded",
    body: "Validators agreed on the decision fields and the verdict was stored with its evidence bundle.",
  },
  SYNCED: {
    title: "Read back from the chain",
    body: "The reader refreshed its local index from the contract.",
  },
  REVOKED: {
    title: "Revoked by the owner",
    body: "The owner marked this case revoked; the verdict is no longer current.",
  },
};

export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  const reduced = useReducedMotion();

  if (!entries.length) {
    return (
      <p className="text-sm text-ink-soft">No activity has been recorded for this claim yet.</p>
    );
  }

  return (
    <ol className="relative">
      <motion.span
        aria-hidden="true"
        className="absolute left-[7px] top-2 bottom-2 w-px origin-top bg-verify/45"
        initial={reduced ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
      {entries.map((entry) => {
        const copy = KIND_COPY[entry.kind] ?? {
          title: entry.kind.charAt(0) + entry.kind.slice(1).toLowerCase(),
          body: "",
        };
        return (
          <li key={entry.id} className="relative pb-6 pl-8 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-verify bg-panel"
            />
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="font-display text-[1.02rem] font-bold">{copy.title}</p>
              <span className="text-[0.7rem] uppercase tracking-[0.16em] text-ink-faint">
                {absoluteTime(entry.createdAt)}
              </span>
            </div>
            {copy.body ? (
              <p className="mt-1 max-w-[56ch] text-sm leading-relaxed text-ink-soft">{copy.body}</p>
            ) : null}
            {entry.txHash ? (
              <p className="mt-1.5 font-mono text-[0.72rem] text-ink-faint">
                transaction {shortHash(entry.txHash, 12)}
              </p>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
