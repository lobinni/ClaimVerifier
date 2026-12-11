import { resolveAddress } from "@/config/registry";
import { humanMessage } from "@/lib/claims/messages";
import type { CaseRecord, SourceEvidence, VerdictRecord } from "@/lib/chain/reads";
import { readCase, readVerdict } from "@/lib/chain/reads";
import { signingKeyConfigured } from "@/lib/chain/writes";
import {
  appendEvent,
  getClaim,
  listEvents,
  updateClaim,
} from "@/lib/db/queries";
import { withTimeout } from "@/lib/timeout";

export const dynamic = "force-dynamic";

const READ_TIMEOUT_MS = 9000;

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const caseId = decodeURIComponent(id).trim();
  if (!caseId) {
    return Response.json(
      { ok: false, code: "CASE_ID_EMPTY", message: humanMessage("CASE_ID_EMPTY") },
      { status: 400 },
    );
  }

  const resolved = resolveAddress();
  const local = await getClaim(caseId).catch(() => null);
  const events = await listEvents(caseId).catch(() => []);

  let chainCase: CaseRecord | null = null;
  let chainVerdict: VerdictRecord | null = null;
  let chainMessage: string | null = null;

  if (resolved.address) {
    try {
      [chainCase, chainVerdict] = await withTimeout(
        Promise.all([readCase(caseId), readVerdict(caseId)]),
        READ_TIMEOUT_MS,
      );
    } catch (error) {
      const code = (error as { code?: string }).code;
      chainMessage =
        code && code !== "CHAIN_UNAVAILABLE" ? humanMessage(code) : (error as Error).message;
    }
  } else {
    chainMessage = humanMessage("ADDRESS_NOT_CONFIGURED");
  }

  if (!local && !chainCase) {
    return Response.json(
      {
        ok: false,
        code: "CASE_NOT_FOUND",
        message: "No case with that identifier exists here or on the contract.",
      },
      { status: 404 },
    );
  }

  const status = chainCase?.status ?? local?.status ?? "DRAFT";
  const evidence: SourceEvidence[] = Array.isArray(chainVerdict?.sources)
    ? (chainVerdict?.sources as SourceEvidence[])
    : Array.isArray(local?.evidence?.sources)
      ? ((local?.evidence?.sources as unknown as SourceEvidence[]) ?? [])
      : [];

  if (local && chainCase && local.status !== status) {
    await updateClaim(caseId, {
      status,
      verdict: chainVerdict?.verdict ?? null,
      reason: chainVerdict?.reason ?? null,
      evidence: (chainVerdict as unknown as Record<string, unknown>) ?? null,
      submitter: chainCase.submitter ?? local.submitter,
      lastReadAt: new Date(),
    }).catch(() => null);
    await appendEvent({
      caseId,
      kind: "SYNCED",
      detail: { status },
    }).catch(() => null);
  }

  const canWrite = Boolean(resolved.address) && signingKeyConfigured();

  return Response.json({
    ok: true,
    caseId,
    claim: chainCase?.claim ?? local?.claim ?? "",
    sources: chainCase?.sources ?? local?.sources ?? [],
    status,
    verdict: chainVerdict?.verdict ?? local?.verdict ?? null,
    reason: chainVerdict?.reason ?? local?.reason ?? null,
    evidence,
    network: resolved.network,
    txHash: local?.txHash ?? null,
    submitter: chainCase?.submitter ?? local?.submitter ?? null,
    claimHash: local?.claimHash ?? null,
    registeredLocally: Boolean(local),
    onChain: Boolean(chainCase),
    chainMessage,
    canRegister: !chainCase && Boolean(local) && canWrite,
    canVerify: Boolean(chainCase) && canWrite && status !== "REVOKED",
    actionError: resolved.address
      ? signingKeyConfigured()
        ? null
        : "SIGNING_KEY_MISSING"
      : "ADDRESS_NOT_CONFIGURED",
    events: events.map((event) => ({
      id: event.id,
      kind: event.kind,
      detail: event.detail,
      txHash: event.txHash,
      createdAt: event.createdAt,
    })),
  });
}
