import { resolveAddress } from "@/config/registry";
import { databaseConfigured } from "@/db";
import { humanMessage } from "@/lib/claims/messages";
import { hashClaim } from "@/lib/claims/hash";
import { validateCaseId, validateClaim, validateSources } from "@/lib/claims/rules";
import { appendEvent, insertClaim, listClaims } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!databaseConfigured()) {
    return Response.json({ ok: true, claims: [], database: false });
  }

  const url = new URL(request.url);
  const query = url.searchParams.get("q") ?? undefined;
  const status = url.searchParams.get("status") ?? undefined;

  try {
    const rows = await listClaims({ query, status, limit: 60 });
    return Response.json({
      ok: true,
      claims: rows.map((row) => ({
        caseId: row.caseId,
        claim: row.claim,
        status: row.status,
        verdict: row.verdict,
        reason: row.reason,
        network: row.network,
        updatedAt: row.updatedAt,
        sourceCount: row.sources.length,
      })),
    });
  } catch (error) {
    return Response.json(
      { ok: false, message: `The local index could not be read: ${(error as Error).message}` },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  if (!databaseConfigured()) {
    return Response.json(
      { ok: false, code: "DATABASE_MISSING", message: humanMessage("DATABASE_MISSING") },
      { status: 503 },
    );
  }

  let body: { caseId?: string; claim?: string; sources?: string[] };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, message: "The request was not readable." }, { status: 400 });
  }

  const caseId = (body.caseId ?? "").trim();
  const claim = body.claim ?? "";
  const sources = Array.isArray(body.sources)
    ? body.sources.map((value) => String(value).trim()).filter(Boolean)
    : [];

  const idCheck = validateCaseId(caseId);
  if (!idCheck.ok) {
    return Response.json(
      { ok: false, code: idCheck.code, message: humanMessage(idCheck.code) },
      { status: 400 },
    );
  }
  const claimCheck = validateClaim(claim);
  if (!claimCheck.ok) {
    return Response.json(
      { ok: false, code: claimCheck.code, message: humanMessage(claimCheck.code) },
      { status: 400 },
    );
  }
  const sourceCheck = validateSources(sources);
  if (!sourceCheck.ok) {
    return Response.json(
      { ok: false, code: sourceCheck.code, message: humanMessage(sourceCheck.code) },
      { status: 400 },
    );
  }

  const digest = await hashClaim(claim);
  if (!digest) {
    return Response.json(
      { ok: false, message: "This browser could not compute the claim digest." },
      { status: 500 },
    );
  }

  const resolved = resolveAddress();

  try {
    const row = await insertClaim({
      caseId,
      claim: claim.replace(/\s+/g, " ").trim(),
      sources,
      claimHash: digest,
      network: resolved.network,
      status: "DRAFT",
    });
    await appendEvent({
      caseId,
      kind: "DRAFTED",
      detail: { sources: sources.length, digest },
    });

    return Response.json({
      ok: true,
      caseId: row.caseId,
      claimHash: row.claimHash,
      status: row.status,
      network: row.network,
      createdAt: row.createdAt,
    });
  } catch (error) {
    return Response.json(
      { ok: false, message: `The draft could not be saved: ${(error as Error).message}` },
      { status: 500 },
    );
  }
}
