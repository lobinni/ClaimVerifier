import { readFileSync } from "node:fs";

import { createChainClient } from "./client";

/**
 * Write transactions.
 *
 * A key is read from the environment at run time and never persisted. When no
 * key is configured the reader says so instead of failing quietly, because a
 * silent no-op is the worst possible outcome for a verification tool.
 */

export class SigningKeyMissingError extends Error {
  readonly code = "SIGNING_KEY_MISSING";
  constructor() {
    super("No signing key is configured, so writes are disabled for this reader.");
    this.name = "SigningKeyMissingError";
  }
}

function loadSigningKey(): `0x${string}` {
  const inline = process.env.GL_PRIVATE_KEY?.trim();
  const keyFile = process.env.GL_PRIVATE_KEY_FILE?.trim();

  let secret = inline;
  if (!secret && keyFile) {
    try {
      secret = readFileSync(keyFile, "utf8").trim();
    } catch {
      throw new SigningKeyMissingError();
    }
  }
  if (!secret) throw new SigningKeyMissingError();
  const normalized = secret.startsWith("0x") ? secret : `0x${secret}`;
  if (!/^0x[0-9a-fA-F]{64}$/.test(normalized)) {
    throw new SigningKeyMissingError();
  }
  return normalized as `0x${string}`;
}

export interface WriteReceipt {
  transactionHash: string;
  functionName: string;
  network: string;
  address: string;
}

export async function sendWrite(
  functionName: string,
  args: unknown[],
): Promise<WriteReceipt> {
  const secret = loadSigningKey();
  const { client, resolved } = await createChainClient();

  let sdk: typeof import("genlayer-js");
  try {
    sdk = await import("genlayer-js");
  } catch (error) {
    throw new Error(`The signing client could not be loaded: ${(error as Error).message}`);
  }

  const account = sdk.createAccount(secret);
  const hash = await client.writeContract({
    account,
    address: resolved.address,
    functionName,
    args,
  });

  return {
    transactionHash: String(hash),
    functionName,
    network: resolved.network,
    address: resolved.address ?? "",
  };
}

export function signingKeyConfigured(): boolean {
  const inline = process.env.GL_PRIVATE_KEY?.trim();
  const keyFile = process.env.GL_PRIVATE_KEY_FILE?.trim();
  if (inline) return /^0x?[0-9a-fA-F]{64}$/.test(inline);
  if (!keyFile) return false;
  try {
    const secret = readFileSync(keyFile, "utf8").trim();
    return /^0x?[0-9a-fA-F]{64}$/.test(secret);
  } catch {
    return false;
  }
}
