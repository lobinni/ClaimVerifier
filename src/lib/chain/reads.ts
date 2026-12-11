import {
  AddressNotConfiguredError,
  ChainUnavailableError,
  createChainClient,
} from "./client";

/**
 * View calls. These never need a key and never mutate anything.
 *
 * Every contract view answers with a JSON string; decoding happens once here
 * so no route or component has to know that.
 */

export interface ContractInfo {
  bundle: string;
  cases: number;
  owner: string;
  version: string;
}

export interface CaseRecord {
  claim: string;
  claim_sha256?: string;
  sources: string[];
  status: string;
  submitter?: string;
  revocation_note?: string;
}

export interface SourceEvidence {
  url: string;
  host: string;
  status: string;
  host_trust: string;
  label: string;
  sha256: string;
  excerpt: string;
  chars: number;
}

export interface VerdictRecord {
  bundle: string;
  case_id: string;
  reason: string;
  sources: SourceEvidence[];
  status: string;
  verdict: string;
  revocation_note?: string;
}

function decode<T>(value: unknown): T {
  if (typeof value !== "string") return value as T;
  return JSON.parse(value) as T;
}

async function view<T>(functionName: string, args: unknown[] = []): Promise<T> {
  const { client, resolved } = await createChainClient();
  try {
    const raw = await client.readContract({
      address: resolved.address as string,
      functionName,
      args,
    });
    return decode<T>(raw);
  } catch (error) {
    if (error instanceof AddressNotConfiguredError || error instanceof ChainUnavailableError) {
      throw error;
    }
    throw new ChainUnavailableError(
      `The contract did not answer ${functionName}: ${(error as Error).message}`,
    );
  }
}

export async function readContractInfo(): Promise<ContractInfo> {
  return view<ContractInfo>("get_contract_info");
}

export async function readCaseIds(): Promise<string[]> {
  const ids = await view<string[]>("list_case_ids");
  return Array.isArray(ids) ? ids : [];
}

export async function readCase(caseId: string): Promise<CaseRecord | null> {
  const record = await view<CaseRecord>("get_case", [caseId]);
  return record && Object.keys(record).length > 0 ? record : null;
}

export async function readVerdict(caseId: string): Promise<VerdictRecord | null> {
  const record = await view<VerdictRecord>("get_verdict", [caseId]);
  return record && Object.keys(record).length > 0 ? record : null;
}

export async function readOfficialHosts(): Promise<string[]> {
  const hosts = await view<string[]>("list_official_hosts");
  return Array.isArray(hosts) ? hosts : [];
}
