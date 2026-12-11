import Link from "next/link";

import { resolveAddress } from "@/config/registry";
import { shortAddress } from "@/lib/format";

export function SiteFooter() {
  const resolved = resolveAddress();

  return (
    <footer className="mt-24 border-t border-rule-strong bg-stock-deep">
      <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8">
        <div className="rule-double mb-8" />
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-2xl font-black leading-tight">
              Claim Verifier
            </p>
            <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-ink-soft">
              A verdict is only worth recording when the pages behind it can be
              re-read by anyone. Unknown is a legitimate answer.
            </p>
          </div>

          <div>
            <p className="field-label mb-3">Reader</p>
            <ul className="space-y-2 text-sm text-ink-soft">
              <li>
                <Link href="/guide" className="link-underline">
                  Live testing guide
                </Link>
              </li>
              <li>
                <Link href="/deployments" className="link-underline">
                  Deployment records
                </Link>
              </li>
              <li>
                <Link href="/#verify" className="link-underline">
                  Verification console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="field-label mb-3">Contract</p>
            <dl className="space-y-2 text-sm text-ink-soft">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-faint">Network</dt>
                <dd className="truncate text-ink">{resolved.network}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-faint">Address</dt>
                <dd className="truncate text-ink">{shortAddress(resolved.address)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-faint">State</dt>
                <dd className="text-ink">{resolved.address ? "deployed" : "not deployed"}</dd>
              </div>
            </dl>
          </div>
        </div>

        <p className="mt-10 text-[0.72rem] uppercase tracking-[0.18em] text-ink-faint">
          Evidence bundle cv-evidence-v1 · MIT licence · Not legal or financial advice
        </p>
      </div>
    </footer>
  );
}
