# Deployment

Deployment is a two-step handshake: publish the contract, then publish its
address. Nothing in the source tree is edited when an address changes.

## The published record

The current Studionet deployment is recorded in
`deployments/registry.json`:

| Field | Value |
| --- | --- |
| Network | `studionet` (chain id 61999) |
| Address | `0x0F6F42A84d8D52b5dF7397a20E3f5b7717A524C1` |
| Status | `deployed` |
| Published | 11 December 2026 |
| Explorer | <https://explorer-studio.genlayer.com/address/0x0F6F42A84d8D52b5dF7397a20E3f5b7717A524C1> |

Confirm it answers before doing anything else:

```bash
node scripts/read_case.mjs --info
```

If that command reports no configured address, the record has been overwritten
or an environment variable is pointing somewhere else — see
[configuration.md](configuration.md).

## 1. Deploy the contract

1. Open Studio and select the network you intend to run on. Studionet is
   chain id 61999; Studio Devnet is the preview network; Localnet is a
   simulator whose address does not survive a reset.
2. Create a new contract file and paste the contents of
   `contracts/claim_verifier.py` unchanged, including the dependency pin on
   the first line.
3. Leave the constructor arguments empty — the constructor takes none.
4. Deploy and note the address from the deployment result.

## 2. Publish the address

Edit `deployments/registry.json` and fill the `claimVerifier` entry for the
network you deployed to:

| Field | Value |
| --- | --- |
| `address` | the deployed address |
| `status` | `deployed` |
| `deployedAt` | ISO date |
| `deployTx` | deployment transaction hash |
| `registeredBy` | the account that deployed it |
| `notes` | anything a future reader should know |

Then run the checks:

```bash
./scripts/check.sh
```

A static test asserts that every address in the registry matches the expected
shape and that **no other file under `src/` contains a literal address**.

## 3. Alternative: environment override

For an ephemeral deployment, or to point a preview build at somebody else's
contract without editing the repository, set:

| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS` | wins over the registry |
| `NEXT_PUBLIC_GENLAYER_NETWORK` | selects the network |
| `CONTRACT_ADDRESS` | wins for the Node helpers in `scripts/` |
| `GENLAYER_NETWORK` | selects the network for the Node helpers |

Precedence for the reader: environment variable, then registry, then
"not yet deployed".

## 4. Confirm the deployment

With the address published, confirm the contract answers:

```bash
node scripts/read_case.mjs --info
```

Expected: an object carrying the owner, the case count, contract version
`1.0.0` and bundle version `cv-evidence-v1`.

If the command reports that no address is configured, the registry entry is
still empty. If it reports an unknown network, the network name is not in the
registry.

## 5. Publish the reader

How to push the repository and build it on a host that runs **without** a
database URL is written down separately in
[github-vercel.md](github-vercel.md), so this file stays about the contract.

## 6. Repeat safely

Redeploying is the same two steps. Keep the previous entry's `notes` when a
case list matters — a new address starts with an empty `case_index`, and the
reader will show an empty register rather than guessing.
