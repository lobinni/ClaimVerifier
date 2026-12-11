# Contract API

Every method below lives on `ClaimVerifier` in
`contracts/claim_verifier.py`. Views are free and need no key; writes are
transactions.

## Writes

| Method | Arguments | Purpose |
| --- | --- | --- |
| `register_case` | `case_id`, `claim`, `sources` | Register a claim with 1–5 HTTPS source pages |
| `verify_case` | `case_id` | Fetch the pages, label them, store the verdict |
| `set_host_trust` | `host`, `official` | Add or remove a host from the official list (owner) |
| `revoke_verdict` | `case_id`, `reason` | Mark a case and its verdict revoked (owner) |

## Views

| Method | Arguments | Purpose |
| --- | --- | --- |
| `get_case` | `case_id` | Registered claim, sources, submitter, status |
| `get_verdict` | `case_id` | Stored verdict, reason, per-source evidence |
| `list_case_ids` | — | All registered case ids, in registration order |
| `is_allowed_host` | `host` | Whether a host is on the official list |
| `list_official_hosts` | — | The whole official host list |
| `get_contract_info` | — | Owner, case count, contract version, bundle version |

The constructor takes **no arguments**. It records the deployer as the owner
and seeds the official host list.

## Input rules

| Field | Rule | Failure code |
| --- | --- | --- |
| `case_id` | 1–64 chars, lower-case letters, digits, dot, dash, underscore, must start alphanumeric, must be new | `CASE_ID_EMPTY`, `CASE_ID_TOO_LONG`, `CASE_ID_CHARSET`, `CASE_ALREADY_EXISTS` |
| `claim` | 16–600 chars after whitespace collapse | `CLAIM_TOO_SHORT`, `CLAIM_TOO_LONG` |
| `sources` | 1–5 entries, unique after normalisation | `SOURCES_EMPTY`, `SOURCES_TOO_MANY`, `SOURCES_DUPLICATE` |
| each source | absolute HTTPS URL, no credentials, no IP-literal host, no whitespace, ≤ 300 chars | `SOURCE_NOT_HTTPS`, `SOURCE_HAS_USERINFO`, `SOURCE_IP_LITERAL`, `SOURCE_WHITESPACE`, `SOURCE_NO_HOST`, `SOURCE_TOO_LONG`, `SOURCE_UNPARSEABLE` |
| caller | must be the owner for owner-only methods | `NOT_OWNER` |
| state | case must exist; a revoked case cannot be verified | `CASE_NOT_FOUND`, `CASE_REVOKED` |

Failures are raised as user errors, so a transaction that fails validation
costs no state change.

## Case record

```json
{
  "claim": "the normalised claim text",
  "claim_sha256": "sha256 of the normalised claim text",
  "sources": ["https://…"],
  "status": "REGISTERED | PENDING | VERIFIED | REVOKED",
  "submitter": "0x…",
  "revocation_note": "present only when revoked"
}
```

## Verdict record

```json
{
  "bundle": "cv-evidence-v1",
  "case_id": "…",
  "reason": "EXPLICIT_SUPPORT | EXPLICIT_DENIAL | SOURCES_DISAGREE | NOT_ADDRESSED | EVIDENCE_INSUFFICIENT | NO_OFFICIAL_SOURCE",
  "sources": [ { "url": "…", "host": "…", "status": "USABLE | UNUSABLE", "host_trust": "official | unlisted", "label": "SUPPORTS | CONTRADICTS | SILENT", "sha256": "…", "excerpt": "…", "chars": 0 } ],
  "status": "VERIFIED | REVOKED",
  "verdict": "SUPPORTS | CONTRADICTS | MIXED | UNKNOWN"
}
```

Both views return a JSON **string**; an absent record is the string `{}`.

## Reason codes

| Code | Means |
| --- | --- |
| `EXPLICIT_SUPPORT` | an official page backs the claim, none denies it |
| `EXPLICIT_DENIAL` | an official page denies it, none backs it |
| `SOURCES_DISAGREE` | official pages support and deny at the same time |
| `NOT_ADDRESSED` | official pages were readable but said nothing about it |
| `EVIDENCE_INSUFFICIENT` | no listed page could be read at all |
| `NO_OFFICIAL_SOURCE` | only unlisted hosts had a readable answer |

## Versioning

`get_contract_info` reports `version` (contract) and `bundle` (evidence
format). The reader refuses to render an evidence bundle whose `bundle` field
it does not recognise, so a future format change cannot be silently
mis-displayed.
