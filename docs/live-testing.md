# Live testing

This walkthrough drives a **deployed** contract. It ships no demo data: every
claim, every case id and every source below is something you write during the
run, and the fixtures under `tests/` never reach the chain.

Prerequisites: a funded account on the target network, Node 18 or newer from
the project root, and the contract published in `deployments/registry.json`.

| | |
| --- | --- |
| Network | GenLayer Studionet, chain id 61999 |
| Contract | `0x0F6F42A84d8D52b5dF7397a20E3f5b7717A524C1` |
| Explorer | <https://explorer-studio.genlayer.com/address/0x0F6F42A84d8D52b5dF7397a20E3f5b7717A524C1> |
| Contract version | `1.0.0` |
| Evidence bundle | `cv-evidence-v1` |

Prefer a click-through pass with no command line? Use
[manual-testing.md](manual-testing.md) instead; the two are designed to be run
in the same session.

## Step 0 — confirm the address

```bash
node scripts/read_case.mjs --info
```

The reader resolves the address from `CONTRACT_ADDRESS`, then from
`deployments/registry.json`. Against this repository the record already holds
the published address, so the command should answer straight away.

The answer must include contract version `1.0.0` and bundle version
`cv-evidence-v1`. If the versions differ, you are reading an older deployment
and the rest of this guide may not apply.

## Step 1 — write a claim you actually care about

Copy `samples/register-case.json` to a path outside the repository, or edit it
in place, and fill in every placeholder:

| Field | Rule |
| --- | --- |
| `caseId` | lower-case, dash-separated, unique on that contract |
| `claim` | one falsifiable sentence, 16–600 characters |
| `sources` | 1–5 HTTPS pages you expect to settle it |

Choose a claim whose answer you do not already know, and pick pages that a
reader could check without an account. If a source needs a login, the contract
will record it as `UNUSABLE` and the case will end `UNKNOWN`.

## Step 2 — register it

```bash
node scripts/write_case.mjs --register <your-file.json> --wait
```

The script needs a signing key from `GL_PRIVATE_KEY` or from
`GL_PRIVATE_KEY_FILE` pointing at a file outside the repository. It prints the
transaction hash and, with `--wait`, the final status. It never prints the key.

Confirm the registration landed:

```bash
node scripts/read_case.mjs --case <your-case-id>
```

Expected: `status` is `REGISTERED`, `submitter` is your account, and
`verdict` is an empty object. An empty verdict at this stage is correct —
nothing has been verified yet.

## Step 3 — verify it

```bash
node scripts/write_case.mjs --verify <your-case-id> --wait
```

Verification runs the non-deterministic block. On a live network this takes
longer than a normal write: a leader fetches the pages and labels them, then
every validator repeats the work.

Read the result:

```bash
node scripts/read_case.mjs --case <your-case-id>
```

Check four things:

1. `verdict` is one of `SUPPORTS`, `CONTRADICTS`, `MIXED`, `UNKNOWN`.
2. `reason` matches the table in [contract-api.md](contract-api.md).
3. Every entry in `sources` has a `status`, a `host_trust`, a `sha256` and an
   excerpt.
4. `status` on the case is `VERIFIED`.

## Step 4 — test the safety rails

Each of these should behave differently from Step 3. Use throwaway case ids.

| Action | Expected |
| --- | --- |
| Register with an `http://` source | rejected before any state changes |
| Register with six sources | rejected |
| Register a case id that already exists | rejected |
| Register a claim shorter than sixteen characters | rejected |
| Add an unlisted host with `--allow-host` and re-verify | that host's entries become `host_trust: official` |
| Verify a case whose pages are all behind a login | `UNKNOWN` / `EVIDENCE_INSUFFICIENT` |
| Verify a case whose pages never mention the claim | `UNKNOWN` / `NOT_ADDRESSED` |
| Register only unlisted hosts and verify | `UNKNOWN` / `NO_OFFICIAL_SOURCE` |

The last three are the important ones: a contract that always answers is a
contract that is guessing.

## Step 5 — read it from the reader

Open the reader, paste the case id into the verification console, and confirm
the evidence table matches the command-line read. The reader performs view
calls only; no wallet is required.

What you should see, in order: status *Registered* with no stamp right after
Step 2; then status *Verified*, a rotated inspection stamp, the reason spelled
out in words, one evidence row per source, and a timeline whose newest entry
is the verification. Anything else — a stamp before verification, a raw error
identifier, a blank card — is a defect; record it in
`templates/manual-test-checklist.md`.

## Step 6 — record what happened

Copy `templates/live-test-report.md` and fill it in while the run is fresh.
It asks for the case ids, the verdicts, the reasons, the wall-clock time each
verification took, and anything that surprised you.

## Step 7 — clean up

If the case was a scratch test, revoke it so the register does not mislead a
later reader:

```bash
node scripts/write_case.mjs --revoke <your-case-id> --note "scratch test" --wait
```

Revocation is owner-only and is recorded on both the case and its verdict.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| `no contract address configured` | registry entry still empty and no `CONTRACT_ADDRESS` |
| `unknown network` | network name not present in `deployments/registry.json` |
| `no signing key` | `GL_PRIVATE_KEY` and `GL_PRIVATE_KEY_FILE` both unset |
| `CASE_ALREADY_EXISTS` | pick a fresh case id; ids are not recycled |
| verdict stays `UNKNOWN` with `EVIDENCE_INSUFFICIENT` | every source failed to load; check the URLs in a browser first |
| verification takes a very long time | normal on a live network; validators are repeating the fetches |
