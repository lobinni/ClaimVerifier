#!/usr/bin/env node
/**
 * Send a write transaction to the live claim verifier.
 *
 * Usage:
 *   node scripts/write_case.mjs --register samples/register-case.json
 *   node scripts/write_case.mjs --verify <case-id>
 *   node scripts/write_case.mjs --revoke <case-id> --note "reason"
 *   node scripts/write_case.mjs --allow-host example.org
 *   node scripts/write_case.mjs --drop-host example.org
 *
 * The signing key is read from GL_PRIVATE_KEY or from a file outside the
 * repository pointed at by GL_PRIVATE_KEY_FILE. It is never written to disk
 * by this script and never printed.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { createAccount, createClient } from "genlayer-js";
import { TransactionStatus } from "genlayer-js/types";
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
  const args = {
    network: null,
    address: null,
    register: null,
    verify: null,
    revoke: null,
    allowHost: null,
    dropHost: null,
    note: "",
    wait: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--network") args.network = argv[++i];
    else if (token === "--address") args.address = argv[++i];
    else if (token === "--register") args.register = argv[++i];
    else if (token === "--verify") args.verify = argv[++i];
    else if (token === "--revoke") args.revoke = argv[++i];
    else if (token === "--allow-host") args.allowHost = argv[++i];
    else if (token === "--drop-host") args.dropHost = argv[++i];
    else if (token === "--note") args.note = argv[++i];
    else if (token === "--wait") args.wait = true;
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
  return {
    name: networkName,
    chain: CHAINS[networkName],
    record: registry.networks[networkName] || null,
  };
}

function resolveAddress(args, network) {
  const address =
    args.address ||
    process.env.CONTRACT_ADDRESS ||
    network.record?.contracts?.claimVerifier?.address ||
    null;
  if (!address) {
    throw new Error(
      `no contract address configured for ${network.name}; set CONTRACT_ADDRESS or publish it in deployments/registry.json`,
    );
  }
  return address;
}

function loadAccount() {
  const inline = process.env.GL_PRIVATE_KEY;
  const keyFile = process.env.GL_PRIVATE_KEY_FILE;
  let secret = inline;
  if (!secret && keyFile) {
    secret = readFileSync(keyFile, "utf8").trim();
  }
  if (!secret) {
    throw new Error(
      "no signing key: export GL_PRIVATE_KEY or GL_PRIVATE_KEY_FILE before sending a write",
    );
  }
  return createAccount(secret.startsWith("0x") ? secret : `0x${secret}`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(
      "Usage: node scripts/write_case.mjs [--network <name>] [--address 0x..] [--register <file>] [--verify <id>] [--revoke <id>] [--allow-host <host>] [--drop-host <host>] [--wait]\n",
    );
    return;
  }

  const actions = [args.register, args.verify, args.revoke, args.allowHost, args.dropHost].filter(
    Boolean,
  );
  if (actions.length !== 1) {
    throw new Error("choose exactly one write action: --register, --verify, --revoke, --allow-host or --drop-host");
  }

  const network = resolveNetwork(args.network);
  const address = resolveAddress(args, network);
  const account = loadAccount();
  const client = createClient({ chain: network.chain });

  let call;
  if (args.register) {
    const draft = JSON.parse(readFileSync(args.register, "utf8"));
    call = {
      functionName: "register_case",
      args: [draft.caseId, draft.claim, draft.sources],
    };
  } else if (args.verify) {
    call = { functionName: "verify_case", args: [args.verify] };
  } else if (args.revoke) {
    call = { functionName: "revoke_verdict", args: [args.revoke, args.note || "revoked"] };
  } else if (args.allowHost) {
    call = { functionName: "set_host_trust", args: [args.allowHost, true] };
  } else {
    call = { functionName: "set_host_trust", args: [args.dropHost, false] };
  }

  const hash = await client.writeContract({ account, address, ...call });
  const payload = {
    network: network.name,
    address,
    functionName: call.functionName,
    transactionHash: hash,
  };

  if (args.wait) {
    const receipt = await client.waitForTransactionReceipt({
      hash,
      status: TransactionStatus.FINALIZED,
      fullTransaction: false,
    });
    payload.status = receipt?.status ?? null;
  }

  process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
}

main().catch((error) => {
  process.stderr.write(`write failed: ${error?.message ?? error}\n`);
  process.exit(1);
});
