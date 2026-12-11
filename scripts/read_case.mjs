#!/usr/bin/env node
/**
 * Read the live claim verifier without holding a key.
 *
 * Usage:
 *   node scripts/read_case.mjs --info
 *   node scripts/read_case.mjs --list
 *   node scripts/read_case.mjs --case <case-id>
 *   node scripts/read_case.mjs --network studionet --address 0x... --info
 *
 * The address resolution order is: --address, CONTRACT_ADDRESS,
 * deployments/registry.json for the selected network.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { createClient } from "genlayer-js";
import {
  localnet,
  studioDevnet,
  studionet,
  testnetAsimov,
  testnetBradbury,
  testnetClarke,
} from "genlayer-js/chains";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const CHAINS = {
  localnet,
  studioDevnet,
  studionet,
  testnetAsimov,
  testnetBradbury,
  testnetClarke,
  "studio-devnet": studioDevnet,
};

function parseArgs(argv) {
  const args = { network: null, address: null, caseId: null, info: false, list: false };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--network") args.network = argv[++i];
    else if (token === "--address") args.address = argv[++i];
    else if (token === "--case") args.caseId = argv[++i];
    else if (token === "--info") args.info = true;
    else if (token === "--list") args.list = true;
    else if (token === "--help" || token === "-h") args.help = true;
    else throw new Error(`unknown argument: ${token}`);
  }
  return args;
}

function loadRegistry() {
  return JSON.parse(readFileSync(join(ROOT, "deployments", "registry.json"), "utf8"));
}

function resolveNetwork(name) {
  const registry = loadRegistry();
  const networkName = name || registry.defaultNetwork;
  if (!Object.prototype.hasOwnProperty.call(CHAINS, networkName)) {
    throw new Error(`unknown network: ${networkName}`);
  }
  const record = registry.networks[networkName] || null;
  return { name: networkName, chain: CHAINS[networkName], record };
}

function resolveAddress(args, network) {
  const fromEnv = process.env.CONTRACT_ADDRESS;
  const fromRegistry = network.record?.contracts?.claimVerifier?.address ?? null;
  const address = args.address || fromEnv || fromRegistry;
  if (!address) {
    throw new Error(
      `no contract address configured for ${network.name}; set CONTRACT_ADDRESS or publish it in deployments/registry.json`,
    );
  }
  return address;
}

function asJson(value) {
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(
      "Usage: node scripts/read_case.mjs [--network <name>] [--address 0x..] [--info] [--list] [--case <id>]\n",
    );
    return;
  }

  const network = resolveNetwork(args.network);
  const address = resolveAddress(args, network);
  const client = createClient({ chain: network.chain });

  const wantInfo = args.info || (!args.list && !args.caseId);
  const wantList = args.list || (!args.info && !args.caseId);

  const payload = { network: network.name, address };

  if (wantInfo) {
    payload.info = asJson(
      await client.readContract({ address, functionName: "get_contract_info", args: [] }),
    );
  }
  if (wantList) {
    payload.caseIds = asJson(
      await client.readContract({ address, functionName: "list_case_ids", args: [] }),
    );
  }
  if (args.caseId) {
    payload.case = asJson(
      await client.readContract({
        address,
        functionName: "get_case",
        args: [args.caseId],
      }),
    );
    payload.verdict = asJson(
      await client.readContract({
        address,
        functionName: "get_verdict",
        args: [args.caseId],
      }),
    );
    payload.allowedHosts = asJson(
      await client.readContract({
        address,
        functionName: "list_official_hosts",
        args: [],
      }),
    );
  }

  process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
}

main().catch((error) => {
  process.stderr.write(`read failed: ${error?.message ?? error}\n`);
  process.exit(1);
});
