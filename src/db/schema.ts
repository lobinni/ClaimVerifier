import {
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * Local index of claims the reader has seen.
 *
 * The chain is the source of truth; this table only makes listing, searching
 * and resuming work between sessions possible. A row that disagrees with the
 * chain is stale, never authoritative.
 */
export const claims = pgTable("claims", {
  caseId: text("case_id").primaryKey(),
  claim: text("claim").notNull(),
  sources: jsonb("sources").notNull().$type<string[]>(),
  claimHash: text("claim_hash").notNull(),
  status: text("status").notNull().default("DRAFT"),
  verdict: text("verdict"),
  reason: text("reason"),
  evidence: jsonb("evidence").$type<Record<string, unknown> | null>(),
  network: text("network").notNull(),
  submitter: text("submitter"),
  txHash: text("tx_hash"),
  lastReadAt: timestamp("last_read_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Append-only timeline shown on a claim's certificate.
 *
 * Every row is an observation, not a claim of truth: DRAFTED happens locally,
 * the rest are reported by a transaction or a read.
 */
export const claimEvents = pgTable("claim_events", {
  id: text("id").primaryKey(),
  caseId: text("case_id")
    .notNull()
    .references(() => claims.caseId, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  detail: jsonb("detail").$type<Record<string, unknown> | null>(),
  txHash: text("tx_hash"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type ClaimRow = typeof claims.$inferSelect;
export type NewClaimRow = typeof claims.$inferInsert;
export type ClaimEventRow = typeof claimEvents.$inferSelect;
