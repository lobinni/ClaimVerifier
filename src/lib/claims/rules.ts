/**
 * Input rules mirrored from contracts/claim_verifier.py.
 *
 * Keep these in step with the contract: a draft the reader accepts must be a
 * draft the chain accepts. tests/test_static_ui.py and the contract tests
 * each cover their own half.
 */

export const MAX_SOURCES = 5;
export const MIN_CLAIM_LENGTH = 16;
export const MAX_CLAIM_LENGTH = 600;
export const MAX_CASE_ID_LENGTH = 64;
export const MAX_SOURCE_LENGTH = 300;

const CASE_ID_PATTERN = /^[a-z0-9][a-z0-9._-]*$/;

export interface RuleResult {
  ok: boolean;
  code: string | null;
}

const pass: RuleResult = { ok: true, code: null };
const fail = (code: string): RuleResult => ({ ok: false, code });

export function normalizeText(value: string): string {
  return (value || "").replace(/\s+/g, " ").trim();
}

export function validateCaseId(caseId: string): RuleResult {
  const raw = (caseId || "").trim();
  if (raw === "") return fail("CASE_ID_EMPTY");
  if (raw.length > MAX_CASE_ID_LENGTH) return fail("CASE_ID_TOO_LONG");
  if (!CASE_ID_PATTERN.test(raw)) return fail("CASE_ID_CHARSET");
  return pass;
}

export function validateClaim(claim: string): RuleResult {
  const raw = normalizeText(claim);
  if (raw.length < MIN_CLAIM_LENGTH) return fail("CLAIM_TOO_SHORT");
  if (raw.length > MAX_CLAIM_LENGTH) return fail("CLAIM_TOO_LONG");
  return pass;
}

export function hostOf(url: string): string {
  try {
    const parts = new URL(url);
    return parts.hostname.toLowerCase();
  } catch {
    return "";
  }
}

function isIpLiteral(host: string): boolean {
  if (!host) return false;
  if (host.startsWith("[") && host.endsWith("]")) return true;
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
}

export function validateSource(url: string): RuleResult {
  const raw = (url || "").trim();
  if (raw === "") return fail("SOURCE_EMPTY");
  if (raw.length > MAX_SOURCE_LENGTH) return fail("SOURCE_TOO_LONG");
  if (raw !== (url || "")) return fail("SOURCE_SURROUNDING_SPACE");
  if (/\s/.test(raw)) return fail("SOURCE_WHITESPACE");

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return fail("SOURCE_UNPARSEABLE");
  }
  if (parsed.protocol !== "https:") return fail("SOURCE_NOT_HTTPS");
  if (parsed.username || parsed.password) return fail("SOURCE_HAS_USERINFO");
  if (!parsed.hostname) return fail("SOURCE_NO_HOST");
  if (isIpLiteral(parsed.hostname.toLowerCase())) return fail("SOURCE_IP_LITERAL");
  return pass;
}

export function validateSources(sources: string[]): RuleResult {
  if (!sources || sources.length === 0) return fail("SOURCES_EMPTY");
  if (sources.length > MAX_SOURCES) return fail("SOURCES_TOO_MANY");
  const seen = new Set<string>();
  for (const url of sources) {
    const result = validateSource(url);
    if (!result.ok) return result;
    const normalized = url.trim().toLowerCase();
    if (seen.has(normalized)) return fail("SOURCES_DUPLICATE");
    seen.add(normalized);
  }
  return pass;
}

export const REASON_MEANINGS: Record<string, string> = {
  EXPLICIT_SUPPORT: "An official page backs the claim and none denies it.",
  EXPLICIT_DENIAL: "An official page denies the claim and none backs it.",
  SOURCES_DISAGREE: "Official pages support and deny the claim at the same time.",
  NOT_ADDRESSED: "Official pages loaded but never addressed the claim.",
  EVIDENCE_INSUFFICIENT: "None of the listed pages could be read.",
  NO_OFFICIAL_SOURCE: "Only unlisted hosts had a readable answer.",
};

export const VERDICT_MEANINGS: Record<string, string> = {
  SUPPORTS: "The listed official pages back this claim.",
  CONTRADICTS: "The listed official pages deny this claim.",
  MIXED: "The listed official pages disagree with each other.",
  UNKNOWN: "The listed pages did not settle this claim.",
};

export const STATUS_MEANINGS: Record<string, string> = {
  DRAFT: "Prepared here, not yet sent to the contract.",
  REGISTERED: "Stored on chain, awaiting verification.",
  PENDING: "Verification is running across the validator set.",
  VERIFIED: "A verdict and evidence bundle are stored on chain.",
  REVOKED: "Marked revoked by the contract owner.",
};
