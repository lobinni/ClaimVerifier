import Link from "next/link";

import { resolveAddress } from "@/config/registry";
import { databaseConfigured } from "@/db";
import { ClaimForm } from "@/components/ClaimForm";
import { ContractStatusCard } from "@/components/ContractStatusCard";
import { VerificationConsole } from "@/components/VerificationConsole";
import { Chip, EmptyState, SectionHeading } from "@/components/ui";
import { listClaims } from "@/lib/db/queries";
import { relativeTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const META_FIELDS = [
  { label: "Evidence", value: "cv-evidence-v1" },
  { label: "Verdicts", value: "Four, including unknown" },
  { label: "Sources", value: "One to five secure pages" },
  { label: "Reader", value: "Keyless reads" },
];

export default async function HomePage() {
  const resolved = resolveAddress();
  const hasDatabase = databaseConfigured();
  const recent = hasDatabase ? await listClaims({ limit: 8 }).catch(() => []) : [];

  return (
    <>
      {/* ---------------------------------------------------------- hero */}
      <section className="relative overflow-hidden border-b border-rule-strong">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[56%] md:block">
          <img
            src="images/certificate-paper.jpg"
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-stock via-stock/78 to-stock/5" />
          <div className="absolute inset-0 bg-gradient-to-t from-stock/70 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-[1180px] px-5 pb-16 pt-16 sm:px-8 sm:pb-24 sm:pt-24">
          <div className="flex flex-wrap items-center gap-3">
            <span className="field-label">Certificate desk</span>
            <span className="h-px w-16 bg-rule-strong" />
            <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-verify">
              {resolved.address ? resolved.network : "awaiting first deployment"}
            </span>
          </div>

          <h1 className="mt-7 max-w-[15ch] text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.92]">
            Does the record actually say that?
          </h1>

          <p className="mt-7 max-w-[52ch] text-[1.06rem] leading-relaxed text-ink-soft">
            Write a claim down, point it at the official pages that ought to settle
            it, and let the validators read those pages themselves. The answer
            arrives with its evidence attached — including the answer that the
            pages say nothing at all.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href="#register"
              className="bg-ink px-7 py-3.5 text-[0.74rem] font-semibold uppercase tracking-[0.2em] text-stock transition-colors duration-150 hover:bg-verify"
            >
              Draft a claim
            </a>
            <a
              href="/guide"
              className="border border-ink px-7 py-3.5 text-[0.74rem] font-semibold uppercase tracking-[0.2em] text-ink transition-colors duration-150 hover:bg-ink hover:text-stock"
            >
              Test a live contract
            </a>
          </div>

          <dl className="mt-14 grid max-w-[46rem] grid-cols-2 gap-x-8 gap-y-5 border-t border-rule-strong pt-6 sm:grid-cols-4">
            {META_FIELDS.map((field) => (
              <div key={field.label}>
                <dt className="field-label">{field.label}</dt>
                <dd className="mt-1.5 text-sm leading-snug text-ink">{field.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------ register */}
      <section id="register" className="mx-auto max-w-[1180px] scroll-mt-24 px-5 pt-16 sm:px-8 sm:pt-20">
        <SectionHeading
          index="01 — Register"
          title="Put a claim on record"
          lede="Every field below is checked against the same rules the contract enforces, so a draft that saves here is a draft the chain will accept."
        />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ClaimForm />
          </div>
          <div className="lg:col-span-5">
            <ContractStatusCard />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- verify */}
      <section id="verify" className="mx-auto max-w-[1180px] scroll-mt-24 px-5 pt-20 sm:px-8">
        <div className="rule-double mb-10" />
        <SectionHeading
          index="02 — Verify"
          title="Read the verdict back"
          lede="Look up any case by its identifier. Nothing here needs a wallet, a signature or a fee."
        />
        <VerificationConsole />
      </section>

      {/* --------------------------------------------------- pull quote */}
      <section className="relative mt-20 overflow-hidden border-y border-rule-strong">
        <div className="absolute inset-y-0 left-0 hidden w-[46%] md:block">
          <img
            src="images/inspection-loupe.jpg"
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-stock via-stock/45 to-transparent" />
        </div>
        <div className="relative mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
          <blockquote className="ml-auto max-w-[34ch] text-right">
            <p className="font-display text-[clamp(1.5rem,3.2vw,2.6rem)] font-black leading-[1.12]">
              “Unknown is not a failure of the instrument. It is the honest answer when
              the record is silent.”
            </p>
            <footer className="mt-5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-ink-faint">
              The standard this desk is built to
            </footer>
          </blockquote>
        </div>
      </section>

      {/* -------------------------------------------------------- desk */}
      <section className="mx-auto max-w-[1180px] px-5 pt-20 sm:px-8">
        <div className="rule-double mb-10" />
        <SectionHeading
          index="03 — At this desk"
          title="Claims in progress"
          lede="A local index of everything drafted or tracked here. The contract remains the only source of truth."
        />

        {!hasDatabase ? (
          <EmptyState
            title="This deployment runs without a local index"
            body="No database is configured here, so drafts are switched off. Everything else works: the verification console reads the live contract directly, and no wallet or fee is needed for a read."
            action={
              <a
                href="/guide"
                className="border border-ink px-5 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-stock"
              >
                Open the live guide
              </a>
            }
          />
        ) : recent.length === 0 ? (
          <EmptyState
            title="Nothing has been written down yet"
            body="Draft the first claim above. It stays at this desk until you register it on chain, and no worked example is shipped with this reader."
            action={
              <a
                href="#register"
                className="border border-ink px-5 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-stock"
              >
                Draft a claim
              </a>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th className="field-label pb-2">Case</th>
                  <th className="field-label pb-2">Claim</th>
                  <th className="field-label pb-2">State</th>
                  <th className="field-label pb-2">Updated</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((row) => (
                  <tr key={row.caseId} className="border-b border-rule align-top">
                    <td className="py-3 pr-4">
                      <Link
                        href={`/case/${encodeURIComponent(row.caseId)}`}
                        className="link-underline font-mono text-[0.82rem]"
                      >
                        {row.caseId}
                      </Link>
                    </td>
                    <td className="max-w-[34rem] py-3 pr-4 text-sm leading-snug text-ink">
                      {row.claim}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-2">
                        <Chip value={row.status} />
                        {row.verdict ? <Chip value={row.verdict} tone="verdict" /> : null}
                      </div>
                    </td>
                    <td className="py-3 text-[0.78rem] text-ink-faint">
                      {relativeTime(row.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
