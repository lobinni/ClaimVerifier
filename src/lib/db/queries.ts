import { and, desc, eq, ilike, or } from "drizzle-orm";

import { getDb } from "@/db";
import { claimEvents, claims, type ClaimEventRow, type ClaimRow } from "@/db/schema";

/**
 * Every helper answers "nothing here" when no database is configured, so a
 * deployment that runs without one still serves live contract reads.
 */

export type ClaimStatus = "DRAFT" | "REGISTERED" | "PENDING" | "VERIFIED" | "REVOKED";

export interface ClaimFilter {
  query?: string;
  status?: string;
  limit?: number;
}

export async function listClaims(filter: ClaimFilter = {}): Promise<ClaimRow[]> {
  const conditions = [];
  if (filter.status) conditions.push(eq(claims.status, filter.status));
  if (filter.query) {
    const needle = `%${filter.query.trim()}%`;
    conditions.push(or(ilike(claims.caseId, needle), ilike(claims.claim, needle)));
  }

  const rows = await getDb()
    .select()
    .from(claims)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(claims.updatedAt))
    .limit(Math.min(filter.limit ?? 40, 200));

  return rows;
}

export async function getClaim(caseId: string): Promise<ClaimRow | null> {
  const rows = await getDb().select().from(claims).where(eq(claims.caseId, caseId)).limit(1);
  return rows[0] ?? null;
}

export async function getClaimByHash(claimHash: string): Promise<ClaimRow | null> {
  const rows = await getDb()
    .select()
    .from(claims)
    .where(eq(claims.claimHash, claimHash))
    .limit(1);
  return rows[0] ?? null;
}

export async function insertClaim(row: {
  caseId: string;
  claim: string;
  sources: string[];
  claimHash: string;
  network: string;
  status?: ClaimStatus;
  submitter?: string | null;
}): Promise<ClaimRow> {
  const inserted = await getDb()
    .insert(claims)
    .values({
      status: row.status ?? "DRAFT",
      submitter: row.submitter ?? null,
      ...row,
    })
    .onConflictDoUpdate({
      target: claims.caseId,
      set: {
        claim: row.claim,
        sources: row.sources,
        claimHash: row.claimHash,
        network: row.network,
        updatedAt: new Date(),
      },
    })
    .returning();
  return inserted[0];
}

export async function updateClaim(
  caseId: string,
  patch: Partial<{
    status: string;
    verdict: string | null;
    reason: string | null;
    evidence: Record<string, unknown> | null;
    txHash: string | null;
    submitter: string | null;
    network: string;
    lastReadAt: Date | null;
  }>,
): Promise<ClaimRow | null> {
  const updated = await getDb()
    .update(claims)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(claims.caseId, caseId))
    .returning();
  return updated[0] ?? null;
}

export async function listEvents(caseId: string): Promise<ClaimEventRow[]> {
  return getDb()
    .select()
    .from(claimEvents)
    .where(eq(claimEvents.caseId, caseId))
    .orderBy(desc(claimEvents.createdAt));
}

export async function appendEvent(input: {
  caseId: string;
  kind: string;
  detail?: Record<string, unknown> | null;
  txHash?: string | null;
}): Promise<ClaimEventRow | null> {
  const rows = await getDb()
    .insert(claimEvents)
    .values({
      id: `${input.caseId}:${input.kind}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`,
      caseId: input.caseId,
      kind: input.kind,
      detail: input.detail ?? null,
      txHash: input.txHash ?? null,
    })
    .returning();
  return rows[0] ?? null;
}

export async function countClaims(): Promise<number> {
  const rows = await getDb().select().from(claims);
  return rows.length;
}
