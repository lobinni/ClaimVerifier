import { networkEntry, resolveAddress, type ResolvedAddress } from "@/config/registry";

/**
 * Chain access for the reader.
 *
 * The SDK is imported lazily so pages that only render local data never pull
 * it in, and every helper funnels through resolveAddress so a deployment can
 * be swapped by editing deployments/registry.json or setting one variable.
 */

export interface ChainClient {
  readContract(args: Record<string, unknown>): Promise<unknown>;
  writeContract(args: Record<string, unknown>): Promise<string>;
}

export class AddressNotConfiguredError extends Error {
  readonly code = "ADDRESS_NOT_CONFIGURED";
  constructor(network: string) {
    super(`No contract address is configured for ${network}.`);
    this.name = "AddressNotConfiguredError";
  }
}

export class ChainUnavailableError extends Error {
  readonly code = "CHAIN_UNAVAILABLE";
  constructor(message: string) {
    super(message);
    this.name = "ChainUnavailableError";
  }
}

/** Network name to SDK chain export. */
const CHAIN_EXPORTS: Record<string, string> = {
  studionet: "studionet",
  "studio-devnet": "studioDevnet",
  localnet: "localnet",
  testnetAsimov: "testnetAsimov",
  testnetBradbury: "testnetBradbury",
  testnetClarke: "testnetClarke",
};

export function currentAddress(network?: string): ResolvedAddress {
  return resolveAddress(network);
}

export async function createChainClient(network?: string): Promise<{
  client: ChainClient;
  resolved: ResolvedAddress;
}> {
  const resolved = resolveAddress(network);
  if (!resolved.address) throw new AddressNotConfiguredError(resolved.network);

  const exportName = CHAIN_EXPORTS[resolved.network];
  const entry = networkEntry(resolved.network);
  if (!exportName) {
    throw new ChainUnavailableError(`Network ${resolved.network} is not supported by the reader.`);
  }

  let sdk: typeof import("genlayer-js");
  let chains: typeof import("genlayer-js/chains");
  try {
    [sdk, chains] = await Promise.all([import("genlayer-js"), import("genlayer-js/chains")]);
  } catch (error) {
    throw new ChainUnavailableError(
      `The chain client could not be loaded: ${(error as Error).message}`,
    );
  }

  const chain = (chains as unknown as Record<string, unknown>)[exportName];
  if (!chain) {
    throw new ChainUnavailableError(`Network ${entry.name} has no chain definition.`);
  }

  try {
    const client = sdk.createClient({ chain } as never) as unknown as ChainClient;
    return { client, resolved };
  } catch (error) {
    throw new ChainUnavailableError(
      `The chain client could not be created: ${(error as Error).message}`,
    );
  }
}
