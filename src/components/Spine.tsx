import { resolveAddress } from "@/config/registry";

/**
 * The certificate spine: a fixed rail that carries the document title, the
 * network and the deployment state for the whole page height.
 */
export function Spine() {
  const resolved = resolveAddress();
  const deployed = Boolean(resolved.address);

  return (
    <aside
      aria-hidden="true"
      className="fixed inset-y-0 left-0 z-30 hidden w-[74px] flex-col items-center justify-between border-r border-rule-strong bg-stock-deep py-6 lg:flex"
    >
      <div className="flex flex-col items-center gap-3">
        <svg viewBox="0 0 40 40" className="h-9 w-9 text-ink" fill="none">
          <rect x="1.5" y="1.5" width="37" height="37" stroke="currentColor" strokeWidth="1.4" />
          <rect x="5.5" y="5.5" width="29" height="29" stroke="currentColor" strokeWidth="0.8" />
          <path
            d="M12 27V13h6.4c3 0 4.8 1.7 4.8 4.3 0 2.7-1.9 4.4-4.9 4.4H15V27h-3Zm3-5.4h3c1.4 0 2.2-.7 2.2-1.9s-.8-1.8-2.2-1.8H15v3.7Z"
            fill="currentColor"
          />
          <path d="M24.5 13h3v14h-3z" fill="currentColor" />
        </svg>
        <span className="h-8 w-px bg-rule-strong" />
      </div>

      <p
        className="select-none text-[0.62rem] font-semibold uppercase tracking-[0.42em] text-ink-faint"
        style={{ writingMode: "vertical-rl" }}
      >
        Claim Verifier — certificate desk
      </p>

      <div className="flex flex-col items-center gap-3">
        <span
          className="select-none text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-ink-faint"
          style={{ writingMode: "vertical-rl" }}
        >
          {resolved.network}
        </span>
        <span
          className={`h-2.5 w-2.5 rounded-full ring-4 ${
            deployed ? "bg-verify ring-verify-wash" : "bg-stamp ring-stamp-wash"
          }`}
        />
      </div>
    </aside>
  );
}
