import Link from "next/link";

import { resolveAddress } from "@/config/registry";
import { CommandButton, CopyPill } from "@/components/CopyPill";
import { SectionHeading } from "@/components/ui";
import { shortAddress } from "@/lib/format";

export const metadata = {
  title: "Live testing guide — Claim Verifier",
  description:
    "How to exercise a deployed claim verifier end to end, without shipped example data.",
};

interface Step {
  number: string;
  title: string;
  body: string[];
  values?: Array<{ label: string; value: string }>;
  commands?: Array<{ label: string; command: string }>;
  expected?: string;
}

const STEPS: Step[] = [
  {
    number: "00",
    title: "Confirm the contract is on record",
    body: [
      "Before anything else, make sure this reader is pointing at a deployed contract. The address comes from the deployment record first and from an environment override second; if neither exists, everything downstream will honestly report that nothing is deployed.",
      "The reader answers with the contract version, the evidence bundle version, the owner and the number of cases already registered. If those are missing, stop here and publish an address.",
    ],
    commands: [{ label: "Copy the read command", command: "node scripts/read_case.mjs --info" }],
    expected: "Contract version 1.0.0 and evidence bundle cv-evidence-v1.",
  },
  {
    number: "01",
    title: "Write a claim you do not already know the answer to",
    body: [
      "Take the claim brief from the templates folder and fill in every blank: one falsifiable sentence, the pages you expect to settle it, and the verdict you would accept as surprising.",
      "Avoid anything behind a login, anything that needs a private dataset, and anything two careful readers could reasonably disagree about. Those come back unknown or mixed, which is correct but tells you nothing about the contract.",
      "Nothing is pre-loaded for you. Every case id on this page is one you invent during the run.",
    ],
    values: [
      { label: "Claim brief", value: "templates/claim-brief.md" },
      { label: "Registration input", value: "samples/register-case.json" },
    ],
  },
  {
    number: "02",
    title: "Register it on chain",
    body: [
      "Registration is a plain write: the case identifier, the claim and its sources, validated by the contract before any state changes. A rejection here costs nothing and tells you exactly which rule you broke.",
      "The reader needs a signing key for this step. Give it one at run time through the signing key variable, or point the signing key file variable at a file outside the repository. The key is never written to disk by this project and never printed.",
      "Once the transaction lands, read the case back. The status should be registered, the submitter should be your account, and the verdict should be empty — nothing has been checked yet.",
    ],
    values: [
      { label: "Signing key", value: "GL_PRIVATE_KEY" },
      { label: "Signing key file", value: "GL_PRIVATE_KEY_FILE" },
    ],
    commands: [
      { label: "Copy the registration command", command: "node scripts/write_case.mjs --register samples/register-case.json --wait" },
      { label: "Copy the read-back command", command: "node scripts/read_case.mjs --case your-case-id" },
    ],
    expected: "Status registered, an empty verdict, and your account as the submitter.",
  },
  {
    number: "03",
    title: "Run the verification",
    body: [
      "This is the non-deterministic step. A leader fetches every listed page, strips the markup, trims it to a budget built around the claim's own words, and asks a model to label what is left. Every other validator repeats the work independently.",
      "The transaction finalises only when the leader and the validators agree on the decision fields: the verdict, the reason code, and each page's address, readability and host standing. Excerpts and digests are stored as evidence and deliberately left out of that comparison.",
      "On a live network this takes far longer than a normal write. That is the point — the validators are reading real pages.",
    ],
    commands: [
      { label: "Copy the verification command", command: "node scripts/write_case.mjs --verify your-case-id --wait" },
    ],
    expected: "Status verified, a verdict from the four allowed values, and one evidence row per source.",
  },
  {
    number: "04",
    title: "Read it in this reader",
    body: [
      "Paste the case identifier into the verification console on the desk page. The reader performs view calls only: no wallet, no signature, no fee.",
      "The certificate shows the verdict stamp, the reason in plain English, a hairline table of every page that was read, and a timeline of everything that happened to this case.",
    ],
    commands: [{ label: "Copy the console lookup", command: "node scripts/read_case.mjs --case your-case-id --info" }],
  },
  {
    number: "05",
    title: "Push the safety rails",
    body: [
      "A verifier that always answers is guessing. Each of these should behave differently from a clean run, and each is cheap to try with a throwaway identifier.",
    ],
    expected: "See the table below.",
  },
  {
    number: "06",
    title: "Write the run down",
    body: [
      "Copy the live test report from the templates folder and fill it in while the run is fresh. Record the case identifiers, the verdicts, the reasons, how long each verification took, and anything that surprised you.",
      "If a case was only a scratch test, revoke it so the register does not mislead a later reader. Revocation is owner-only and lands on both the case and its verdict.",
    ],
    values: [{ label: "Live test report", value: "templates/live-test-report.md" }],
    commands: [
      { label: "Copy the revocation command", command: "node scripts/write_case.mjs --revoke your-case-id --note scratch test --wait" },
    ],
  },
];

const RAILS: Array<{ attempt: string; expected: string }> = [
  { attempt: "A source that does not use a secure address", expected: "Rejected before any state changes" },
  { attempt: "Six sources on one claim", expected: "Rejected, five is the maximum" },
  { attempt: "An identifier already in use", expected: "Rejected, identifiers are not recycled" },
  { attempt: "A claim under sixteen characters", expected: "Rejected as too short to verify" },
  { attempt: "An owner-only action from any other account", expected: "Rejected as not the owner" },
  { attempt: "Every listed page behind a login", expected: "Unknown, with insufficient evidence" },
  { attempt: "Pages that load but never mention the claim", expected: "Unknown, with no supporting text" },
  { attempt: "Only unlisted hosts with a readable answer", expected: "Unknown, with no official source" },
];

const TROUBLE: Array<{ symptom: string; cause: string }> = [
  { symptom: "No contract address is configured", cause: "The deployment record is still empty and no override is set" },
  { symptom: "The network is not recognised", cause: "Its name is missing from the deployment record" },
  { symptom: "No signing key is configured", cause: "Both signing key variables are unset" },
  { symptom: "The identifier is already taken", cause: "Choose a fresh one; identifiers are never recycled" },
  { symptom: "Verdict stays unknown with insufficient evidence", cause: "Every source failed to load — check the pages in a browser first" },
  { symptom: "Verification takes a very long time", cause: "Normal on a live network; validators are repeating the fetches" },
];

export default function GuidePage() {
  const resolved = resolveAddress();

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8">
      <SectionHeading
        index="Guide — live contract"
        title="Test a deployed contract end to end"
        lede="This walkthrough drives a real deployment. It ships no example data: every case identifier, claim and source below is something you write during the run."
      />

      <div className="relative mb-12 overflow-hidden border border-rule-strong">
        <img
          src="images/stamp-desk.jpg"
          alt=""
          className="h-56 w-full object-cover object-center sm:h-72"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stock/92 via-stock/55 to-transparent" />
        <div className="absolute inset-0 flex items-end p-6 sm:p-8">
          <p className="max-w-[34ch] font-display text-[clamp(1.1rem,2.2vw,1.6rem)] font-black leading-tight">
            Nothing here is pre-loaded. Every case you see was written during your own run.
          </p>
        </div>
      </div>

      <div className="certificate grain relative mb-12 p-6 sm:p-8">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <span className="field-label">Network</span>
            <p className="mt-1.5 text-sm text-ink">{resolved.network}</p>
          </div>
          <div>
            <span className="field-label">Address on record</span>
            <p className="mt-1.5 flex flex-wrap items-center gap-3">
              <span className="font-mono text-[0.82rem]">
                {resolved.address ? shortAddress(resolved.address, 10) : "not published"}
              </span>
              {resolved.address ? <CopyPill value={resolved.address} label="Copy address" /> : null}
            </p>
          </div>
          <div>
            <span className="field-label">Before you start</span>
            <p className="mt-1.5 text-sm text-ink-soft">
              {resolved.address
                ? "Publish the address, then work through the steps in order."
                : "Publish an address in the deployment record first."}
            </p>
          </div>
        </div>
      </div>

      <ol className="space-y-10">
        {STEPS.map((step) => (
          <li key={step.number} className="grid gap-6 border-t border-rule pt-8 lg:grid-cols-[13rem_1fr]">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <span className="field-label tabular">Step {step.number}</span>
              <p className="mt-2 font-display text-[1.35rem] font-black leading-tight">
                {step.title}
              </p>
            </div>

            <div className="max-w-[64ch]">
              {step.body.map((paragraph) => (
                <p key={paragraph} className="mb-3 text-[0.97rem] leading-relaxed text-ink-soft">
                  {paragraph}
                </p>
              ))}

              {step.values ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {step.values.map((value) => (
                    <CopyPill key={value.value} value={value.value} label={value.value} mono />
                  ))}
                </div>
              ) : null}

              {step.commands ? (
                <div className="mt-4 flex flex-wrap gap-3">
                  {step.commands.map((item) => (
                    <CommandButton key={item.label} command={item.command} label={item.label} />
                  ))}
                </div>
              ) : null}

              {step.expected ? (
                <p className="mt-4 border-l-2 border-verify bg-verify-wash px-4 py-3 text-sm leading-relaxed text-verify-deep">
                  <span className="field-label field-label-dark mr-2">Expected</span>
                  {step.expected}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>

      <section className="mt-16">
        <div className="rule-double mb-8" />
        <h2 className="text-[clamp(1.6rem,3vw,2.3rem)]">Safety rails</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-ink">
                <th className="field-label pb-2">Attempt</th>
                <th className="field-label pb-2">What should happen</th>
              </tr>
            </thead>
            <tbody>
              {RAILS.map((rail) => (
                <tr key={rail.attempt} className="border-b border-rule">
                  <td className="py-3 pr-6 text-sm text-ink">{rail.attempt}</td>
                  <td className="py-3 text-sm text-ink-soft">{rail.expected}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-16">
        <div className="rule-double mb-8" />
        <h2 className="text-[clamp(1.6rem,3vw,2.3rem)]">When something goes wrong</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-ink">
                <th className="field-label pb-2">Symptom</th>
                <th className="field-label pb-2">Likely cause</th>
              </tr>
            </thead>
            <tbody>
              {TROUBLE.map((row) => (
                <tr key={row.symptom} className="border-b border-rule">
                  <td className="py-3 pr-6 text-sm text-ink">{row.symptom}</td>
                  <td className="py-3 text-sm text-ink-soft">{row.cause}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <CommandButton command="./scripts/check.sh" label="Copy the full check command" />
          <Link
            href="/deployments"
            className="border border-ink px-5 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-stock"
          >
            Deployment records
          </Link>
          <Link
            href="/"
            className="border border-rule-strong px-5 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ink-soft transition-colors hover:border-verify hover:text-verify"
          >
            Back to the desk
          </Link>
        </div>
      </section>
    </div>
  );
}
