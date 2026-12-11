import type { SourceEvidence } from "@/lib/chain/reads";
import { shortHash } from "@/lib/format";

import { Chip } from "./ui";

/**
 * The evidence table is the hero object of a claim: a hairline-ruled list of
 * every page that was read, what it said, and whether it counts.
 */
export function EvidenceTable({ sources }: { sources: SourceEvidence[] }) {
  if (!sources.length) {
    return (
      <p className="border border-dashed border-rule-strong px-4 py-6 text-center text-sm text-ink-soft">
        No evidence was recorded for this claim.
      </p>
    );
  }

  return (
    <div className="-mx-1 overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-ink">
            <th className="field-label px-1 pb-2">Source page</th>
            <th className="field-label px-1 pb-2">Host standing</th>
            <th className="field-label px-1 pb-2">Readable</th>
            <th className="field-label px-1 pb-2">What it said</th>
            <th className="field-label px-1 pb-2">Text digest</th>
          </tr>
        </thead>
        <tbody>
          {sources.map((source) => (
            <tr key={source.url} className="border-b border-rule align-top">
              <td className="px-1 py-3">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="link-underline block max-w-[22rem] truncate text-sm text-ink"
                  title={source.url}
                >
                  {displayUrl(source.url)}
                </a>
                <span className="mt-1 block text-[0.7rem] text-ink-faint">{source.host}</span>
              </td>
              <td className="px-1 py-3">
                <Chip value={source.host_trust} tone="source" />
              </td>
              <td className="px-1 py-3">
                <Chip value={source.status} tone="source" />
              </td>
              <td className="px-1 py-3">
                <Chip value={source.label} tone="source" />
                {source.excerpt ? (
                  <p className="mt-2 max-w-[26rem] text-[0.8rem] leading-snug text-ink-soft">
                    “{source.excerpt}”
                  </p>
                ) : null}
              </td>
              <td className="px-1 py-3 font-mono text-[0.72rem] text-ink-faint">
                {source.sha256 ? shortHash(source.sha256, 12) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A readable label for an address without showing the whole thing. */
function displayUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === "/" ? "" : parsed.pathname;
    return `${parsed.hostname}${path}`.slice(0, 64);
  } catch {
    return url.slice(0, 64);
  }
}
