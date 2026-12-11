import registryJson from "../../deployments/registry.json";

/**
 * The single place a contract address is read from.
 *
 * Resolution order for the reader:
 *   1. NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS
 *   2. the entry in deployments/registry.json for the selected network
 *   3. null — the reader renders a "not yet deployed" state
 *
 * Nothing else under src/ may contain a literal address; a static test walks
 * the tree and fails if one appears.
 */

export type ContractStatus = "not-deployed" | "deployed";

export interface ClaimVerifierEntry {
  address: string | null;
  status: ContractStatus;
  deployedAt: string | null;
  deployTx: string | null;
  registeredBy: string | null;
  notes: string;
}

export interface NetworkEntry {
  label: string;
  chainId: number | null;
  explorer: string;
  contracts: { claimVerifier: ClaimVerifierEntry };
}

interface RegistryFile {
  version: number;
  defaultNetwork: string;
  networks: Record<string, NetworkEntry>;
}

const registry = registryJson as unknown as RegistryFile;

export type AddressSource = "environment" | "registry" | "none";

export interface ResolvedAddress {
  network: string;
  address: string | null;
  source: AddressSource;
  entry: ClaimVerifierEntry | null;
}

export function listNetworks(): Array<{ name: string } & NetworkEntry> {
  return Object.entries(registry.networks).map(([name, entry]) => ({
    name,
    ...entry,
  }));
}

export function defaultNetworkName(): string {
  const override = process.env.NEXT_PUBLIC_GENLAYER_NETWORK?.trim();
  if (override && Object.hasOwn(registry.networks, override)) return override;
  return registry.defaultNetwork;
}

export function networkEntry(name?: string): { name: string } & NetworkEntry {
  const wanted = name?.trim() || defaultNetworkName();
  const entry = registry.networks[wanted];
  if (!entry) {
    const fallback = registry.networks[registry.defaultNetwork];
    if (!fallback) throw new Error("address registry has no networks");
    return { name: registry.defaultNetwork, ...fallback };
  }
  return { name: wanted, ...entry };
}

export function resolveAddress(network?: string): ResolvedAddress {
  const selected = networkEntry(network);
  const override = process.env.NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS?.trim();
  if (override) {
    return {
      network: selected.name,
      address: override,
      source: "environment",
      entry: selected.contracts.claimVerifier,
    };
  }
  const entry = selected.contracts.claimVerifier;
  return {
    network: selected.name,
    address: entry.address,
    source: entry.address ? "registry" : "none",
    entry,
  };
}

export function registryVersion(): number {
  return registry.version;
}
