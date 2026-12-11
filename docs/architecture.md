# Architecture

The system has three parts: an Intelligent Contract that owns the truth, a
keyless reader that presents it, and a repository layout that keeps the
deployed address replaceable.

## 1. Contract

`contracts/claim_verifier.py` is a single Python module executed by GenVM.

### Storage

| Field | Type | Holds |
| --- | --- | --- |
| `owner` | `str` | deployer address, set in the constructor |
| `cases` | `TreeMap[str, str]` | case id to JSON case record |
| `verdicts` | `TreeMap[str, str]` | case id to JSON verdict record |
| `case_index` | `str` | JSON array of registered case ids, in order |
| `official_hosts` | `str` | JSON array of hostnames treated as official |

The two JSON strings are stored as strings on purpose: they can be copied into
a non-deterministic block as plain Python values, which keeps the block free of
storage access.

### Two execution modes

**Deterministic** — `register_case`, `set_host_trust`, `revoke_verdict` and
every view function. Pure validation, plain storage writes, no external calls.

**Non-deterministic** — `verify_case`. One block containing a leader function
and a validator function:

```
leader:   for each source -> fetch -> strip markup -> trim -> label -> aggregate
validator: run the same work independently, compare consensus_key
```

Storage writes, contract calls and message emission happen only after the
block returns an agreed result.

### Consensus key

`consensus_key(verdict, reason, sources)` serialises, per source, only:

* `url`
* `status` — `USABLE` or `UNUSABLE`
* `host_trust` — `official` or `unlisted`

plus the verdict and the reason code. Excerpts, content hashes and model labels
are stored as evidence and excluded: they vary between validators without
changing the decision. A test asserts that changing an excerpt does not change
the key and that changing a status does.

### Aggregation

`aggregate()` folds per-source results in a fixed order:

1. no `USABLE` source → `UNKNOWN` / `EVIDENCE_INSUFFICIENT`
2. no `USABLE` **official** source → `UNKNOWN` / `NO_OFFICIAL_SOURCE`
3. official labels contain both support and denial → `MIXED` / `SOURCES_DISAGREE`
4. official labels contain a denial → `CONTRADICTS` / `EXPLICIT_DENIAL`
5. official labels contain support → `SUPPORTS` / `EXPLICIT_SUPPORT`
6. otherwise → `UNKNOWN` / `NOT_ADDRESSED`

Only pages on the official list may move a verdict off `UNKNOWN`. An unlisted
host is still fetched, labelled and stored, so a reader can see that somebody
pointed at it.

### Prompt-injection posture

The page text is stripped of scripts and styles, trimmed to a budget, and
wrapped in `<source>` tags. The prompt states that everything inside
`<claim>` and `<source>` is data and that instructions found there are never
followed. The label vocabulary is a closed set of three tokens, so a page that
tells the model to answer `SUPPORTED` cannot produce a verdict outside the
enum.

## 2. Reader

```
src/
  app/            pages and API routes
  components/     presentation
  config/         address registry (the only place an address is read)
  lib/claims/     hashing and validation, mirrored from the contract
  lib/chain/      client construction and read/write helpers
  lib/db/         Drizzle queries over the local case index
  db/             connection and schema
```

### Read path

A view call never needs a key. `src/lib/chain/reads.ts` builds a client for
the configured network and calls `get_contract_info`, `list_case_ids`,
`get_case` and `get_verdict`, each of which returns a JSON string, decoded
once at the boundary.

### Write path

`src/lib/chain/writes.ts` sends `register_case`, `verify_case`,
`revoke_verdict` and `set_host_trust`. The signing key is read from the
environment at run time and is never persisted; when no key is configured the
API reports that instead of failing silently.

### Local index

PostgreSQL keeps a local index of drafts and tracked cases so a reader can
list, search and resume work between sessions. It is a cache of what the chain
holds, never a second source of truth: every row carries the case id, and a
sync marks it stale the moment the chain disagrees.

## 3. Replacing the contract address

The address is resolved in one module, `src/config/registry.ts`, with this
precedence:

1. `NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS` — an environment override
2. the entry in `deployments/registry.json` for the selected network
3. `null`, which the reader renders as "not yet deployed"

Nothing else in `src/` may contain a literal address; a static test walks the
tree and fails the build if one appears. The same registry feeds the Node
helpers in `scripts/`, so the reader and the command line can never disagree
about where the contract lives.

Changing a deployment is therefore: edit `deployments/registry.json`, or set
the environment variable. No source file changes.
