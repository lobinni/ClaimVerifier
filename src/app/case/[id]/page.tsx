import type { Metadata } from "next";
import Link from "next/link";

import { CaseView } from "@/components/CaseView";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const caseId = decodeURIComponent(id);
  return {
    title: `Case ${caseId} — Claim Verifier`,
    description: `Evidence and verdict recorded for case ${caseId}.`,
  };
}

export default async function CasePage({ params }: Params) {
  const { id } = await params;
  const caseId = decodeURIComponent(id);

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8">
      <div className="mb-8 flex flex-wrap items-center gap-4">
        <Link href="/#verify" className="link-underline text-sm text-ink-soft">
          Back to the console
        </Link>
        <span className="h-px flex-1 bg-rule" />
        <span className="field-label">Single case record</span>
      </div>

      <CaseView caseId={caseId} />
    </div>
  );
}
