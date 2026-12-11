import { networkEntry, resolveAddress } from "@/config/registry";
import { databaseConfigured } from "@/db";
import { humanMessage } from "@/lib/claims/messages";
import { readContractInfo, type ContractInfo } from "@/lib/chain/reads";
import { signingKeyConfigured } from "@/lib/chain/writes";
import { countClaims } from "@/lib/db/queries";
import { withTimeout } from "@/lib/timeout";

export const dynamic = "force-dynamic";

const READ_TIMEOUT_MS = 9000;

export async function GET() {
  const resolved = resolveAddress();
  const entry = networkEntry();

  let contract: ContractInfo | null = null;
  let contractMessage: string | null = null;

  if (!resolved.address) {
    contractMessage = humanMessage("ADDRESS_NOT_CONFIGURED");
  } else {
    try {
      contract = await withTimeout(readContractInfo(), READ_TIMEOUT_MS);
    } catch (error) {
      const code = (error as { code?: string }).code;
      // Configuration problems get the plain sentence; transport problems keep
      // their detail so a stalled peer is distinguishable from a wrong address.
      contractMessage =
        code && code !== "CHAIN_UNAVAILABLE" ? humanMessage(code) : (error as Error).message;
    }
  }

  let localClaims = 0;
  try {
    localClaims = await countClaims();
  } catch {
    localClaims = 0;
  }

  return Response.json({
    ok: true,
    database: databaseConfigured(),
    network: resolved.network,
    label: entry.label,
    chainId: entry.chainId,
    explorer: entry.explorer,
    address: resolved.address,
    addressSource: resolved.source,
    deployed: Boolean(resolved.address),
    contract,
    contractMessage,
    localClaims,
    signingKeyConfigured: signingKeyConfigured(),
  });
}
