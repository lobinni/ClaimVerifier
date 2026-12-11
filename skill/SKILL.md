---
name: claim-verifier
description: Register a factual claim with the claim verifier contract, run its verification, and read the verdict back with its evidence bundle.
---

# Claim Verifier skill

Use this skill when asked to register, verify, read or revoke a claim on a
deployed claim verifier contract.

## Ground rules

* Never invent a claim, a case identifier or a source page on the user's
  behalf. Ask for the sentence they want checked and the pages they expect to
  settle it.
* Never invent a verdict. Read it from the contract; an empty verdict means
  verification has not run.
* Never print, echo or store a signing key. It comes from the environment at
  run time.
* Never treat `UNKNOWN` as a failure to report. It is a valid verdict and
  carries a reason code that explains which of the three unknown cases applied.

## Read path (no key required)

The address resolves from the deployment record for the selected network, or
from an environment override. Read contract information, the registered case
identifiers, one case and its verdict with the read helper:

```
node scripts/read_case.mjs --info
node scripts/read_case.mjs --list
node scripts/read_case.mjs --case <case-id>
```

Every view answers with a JSON string; the helper decodes it and prints a
single object.

## Write path (signing key required)

Exactly one action per invocation:

```
node scripts/write_case.mjs --register <input-file> --wait
node scripts/write_case.mjs --verify <case-id> --wait
node scripts/write_case.mjs --revoke <case-id> --note <reason> --wait
node scripts/write_case.mjs --allow-host <host>
node scripts/write_case.mjs --drop-host <host>
```

Without `--wait` the helper prints the transaction hash and returns; with it,
it waits for finalisation and prints the status as well.

## Input rules the contract enforces

| Field | Rule |
| --- | --- |
| case identifier | 1–64 characters, lower-case letters, digits, dot, dash, underscore, starts alphanumeric, unique |
| claim | 16–600 characters after whitespace is collapsed |
| sources | 1–5 entries, all distinct after normalisation |
| each source | absolute HTTPS URL, no credentials, no IP-literal host, no whitespace, at most 300 characters |

A rejection is raised as a user error before any state changes, so a failed
write costs nothing.

## Verdict vocabulary

| Verdict | Reason codes it can carry |
| --- | --- |
| `SUPPORTS` | `EXPLICIT_SUPPORT` |
| `CONTRADICTS` | `EXPLICIT_DENIAL` |
| `MIXED` | `SOURCES_DISAGREE` |
| `UNKNOWN` | `NOT_ADDRESSED`, `EVIDENCE_INSUFFICIENT`, `NO_OFFICIAL_SOURCE` |

Only pages whose host is on the official list may move a verdict off
`UNKNOWN`. Unlisted pages are still fetched, labelled and stored as evidence.

## Reading the evidence

Each source row carries the page address, whether it was readable, whether its
host is official, what the model labelled it, a SHA-256 of the extracted text,
and a short excerpt. The digest and the excerpt are evidence for a human; they
are deliberately excluded from the consensus key, so two validators may differ
on them without disagreeing about the verdict.

## When a read fails

| Situation | What to say |
| --- | --- |
| no address configured | the contract has not been published yet; point at the deployment guide |
| network not recognised | the network name is missing from the deployment record |
| no signing key | reads work, writes are disabled until a key is supplied |
| case not found | no case with that identifier exists on the contract |
| verdict empty | the case is registered but verification has not run |
