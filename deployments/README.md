# Address registry

`registry.json` is the only place in this repository where a contract address
is written down. Everything else — the reader, the Node helpers, the tests —
reads it.

## Format

```json
{
  "version": 1,
  "defaultNetwork": "studionet",
  "networks": {
    "<network-name>": {
      "label": "human readable name",
      "chainId": 61999,
      "explorer": "https://…",
      "contracts": {
        "claimVerifier": {
          "address": null,
          "status": "not-deployed",
          "deployedAt": null,
          "deployTx": null,
          "registeredBy": null,
          "notes": "why this entry looks the way it does"
        }
      }
    }
  }
}
```

`address` is either a full address or `null`. `status` is `not-deployed` or
`deployed`. Nothing else in the file is load-bearing.

## How an address is resolved

**Reader (browser and server):** `src/config/registry.ts`

1. `NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS`
2. the entry for `NEXT_PUBLIC_GENLAYER_NETWORK` (or `defaultNetwork`)
3. `null` → the reader shows a "not yet deployed" state

**Node helpers (`scripts/`):**

1. `--address`
2. `CONTRACT_ADDRESS`
3. the registry entry for `--network` (or `GENLAYER_NETWORK`, or `defaultNetwork`)

Both paths decode the same file, so the reader and the command line can never
point at different contracts.

## Replacing an address

Edit `registry.json`, save, done. No source file changes, no rebuild of any
module other than the one that reads the file.

For a temporary deployment, prefer the environment variable so the repository
stays clean:

```bash
NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS=0x… npm run dev
```

## Guard rails

`tests/test_static_ui.py` walks `src/` and fails if any TypeScript file other
than the registry module contains a literal address. That is what keeps this
file authoritative rather than merely conventional.

`scripts/scan_secrets.py` allows this file, and only this file, to carry
address-shaped strings; anything that looks like a private key anywhere fails
the check.

## Adding a network

Add an entry under `networks`, give it a `label` and an `explorer`, leave
`claimVerifier.address` as `null` until you deploy, and pick a
`defaultNetwork` that exists as a key. The reader lists every network in the
file on its deployments view, so a new entry appears without a code change.
