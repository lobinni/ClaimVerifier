# Claim Verifier

Claim Verifier records an on-chain verdict on whether named official pages
support, contradict, or say nothing about a factual claim. Verdicts are
`SUPPORTS`, `CONTRADICTS`, `MIXED` or `UNKNOWN` — and unknown is a real answer.
A Python Intelligent Contract reads the pages inside one non-deterministic
block, a model labels each page, and validators agree on the decision fields
before anything is stored. A keyless reader under `src/` drafts claims, reads
verdicts and shows the evidence bundle.

| | |
| --- | --- |
| Network | GenLayer Studionet (chain id 61999) |
| Contract | `contracts/claim_verifier.py` |
| Deployed at | `0x0F6F42A84d8D52b5dF7397a20E3f5b7717A524C1` |
| Explorer | <https://explorer-studio.genlayer.com/address/0x0F6F42A84d8D52b5dF7397a20E3f5b7717A524C1> |
| Reader | Next.js application under `src/` |
| Evidence bundle | `cv-evidence-v1` |
| Tests | `./scripts/check.sh` |
| Licence | MIT |

## How it works

1. **Draft.** A claim, its case identifier and one to five secure source pages
   are checked against the contract's own input rules before anything is
   stored. The reader hashes the claim with the same digest the contract uses.
2. **Register.** `register_case` stores the case and its sources. At this point
   the status is registered and there is no verdict yet — nothing has been
   checked.
3. **Verify.** One non-deterministic block runs. A leader fetches each page,
   strips the markup, trims it to a budget built around the claim's own words,
   and asks a model to label what is left. Every other validator repeats the
   work independently.
4. **Agree.** The transaction finalises only when leader and validators match
   on the decision fields: the verdict, the reason code, and each page's
   address, readability and host standing. Excerpts, digests and model wording
   are stored as evidence and deliberately left out of that comparison.
5. **Read.** `get_verdict` is a view. No wallet, no signature, no fee. The
   reader renders the verdict, the reason in plain English, a table of every
   page that was read, and a timeline of what happened to the case.

```mermaid
flowchart LR
    U[Submitter] -->|register_case: claim plus 1-5 HTTPS pages| C[(ClaimVerifier)]
    U -->|verify_case| C
    C --> L[Leader validator]
    L -->|web.get, then web.render for script shells| W[(Official pages)]
    L -->|visible text, markup removed, untrusted SOURCE data| M[Model labels each page<br/>SUPPORTS / CONTRADICTS / SILENT]
    L -->|verdict plus reason plus per-page state| V{Other validators re-run<br/>and compare}
    V -->|same decision fields| S[(Stored verdict<br/>plus cv-evidence-v1 bundle)]
    V -->|different| L
    S -->|get_verdict: view, no key| UI[Reader]
```

Only pages whose host is on the official list may move a verdict off
`UNKNOWN`. Unlisted pages are still fetched, labelled and stored, so a reader
can always see that somebody pointed at one.

## What the steward should see after following the instructions

Work through [docs/live-testing.md](docs/live-testing.md) against the deployed
contract above, then confirm each of these on the reader:

* **The instrument is on record.** The status card on the desk page reads
  *On record* with the Studionet network, the shortened contract address and a
  copy button, contract version `1.0.0`, evidence bundle `cv-evidence-v1`, the
  owner address, and the number of cases already registered. The rail down the
  left edge carries a green dot.
* **A rejected draft never saves.** Entering six sources, a non-secure address,
  a used identifier or a claim under sixteen characters produces an English
  sentence explaining which rule failed — never an error code — and leaves the
  register untouched.
* **A registered case has no verdict.** Looking it up shows status *Registered*
  with no stamp, no reason and an empty evidence table, plus a timeline entry
  for the draft and one for the registration. That emptiness is correct.
* **A verified case carries a stamp.** Status *Verified*, a rotated inspection
  stamp in green, red, amber or grey, the verdict meaning in one sentence, the
  reason code spelled out in words, one evidence row per source with its host
  standing, readability, what the model said, a short excerpt and a text digest,
  and a timeline whose rule line draws itself as the entries appear.
* **The safety rails behave differently.** Pages behind a login come back
  *Unknown* with insufficient evidence. Pages that load but never mention the
  claim come back *Unknown* with no supporting text. Only unlisted hosts with a
  readable answer come back *Unknown* with no official source. A contract that
  always answers would be guessing.
* **The deployment record agrees.** The deployments page lists Studionet as
  *deployed* with the address copyable, and the other networks as *awaiting
  deployment*. Changing an address means editing one file or setting one
  environment variable; no source file changes.
* **Copy buttons confirm.** Every copy control on the guide flips to *Copied to
  the clipboard* for a moment. The lines they copy are never printed on the
  page.

If this deployment runs without a database, the register instead shows *This
deployment runs without a local index* and everything above still works, because
reads go straight to the contract.

## Quick start

```bash
./scripts/check.sh
```

The script parses the contract, runs the test suite, scans for secrets and
builds the reader. Nothing in it needs a wallet, a key or a network call: the
web fetches and the model answers are replaced by fixtures.

To exercise the deployed contract instead, follow
[docs/live-testing.md](docs/live-testing.md). For a click-through pass with no
command line at all, follow [docs/manual-testing.md](docs/manual-testing.md).

## Why the non-deterministic step is necessary

Three parts of this problem are not reproducible bytecode:

1. **Reading a live page.** The content of an official page at execution time
   is not something every validator can recompute from the transaction.
2. **Judging natural language.** "Does this page back the claim?" needs
   language understanding, and the page text is untrusted input.
3. **Agreeing on a fuzzy result.** Validators must converge on the decision,
   not on the model's wording.

## What the verdict means

* `SUPPORTS` — at least one official page backs the claim and none denies it.
* `CONTRADICTS` — at least one official page denies it and none backs it.
* `MIXED` — official pages disagree (`SOURCES_DISAGREE`).
* `UNKNOWN` — pages are silent (`NOT_ADDRESSED`), none of them could be read
  (`EVIDENCE_INSUFFICIENT`), or only unlisted hosts had an answer
  (`NO_OFFICIAL_SOURCE`).

Safety properties, each covered by a test:

* HTTPS only; no credentials in the URL, no IP-literal hosts, no whitespace,
  bounded lengths, at most five sources, no duplicates.
* A built-in official host list the deployer can extend at runtime; unlisted
  hosts stay visible as evidence but cannot certify a claim alone.
* Page text is wrapped as untrusted `<source>` data and the prompt states that
  nothing inside it is an instruction.
* Every source stores a SHA-256 of the extracted text and a short excerpt in a
  `cv-evidence-v1` bundle.
* An unreadable page is `UNUSABLE`, never a silent `SUPPORTS`.
* Excerpts, hashes and model wording are evidence only; they are deliberately
  excluded from the consensus key.

## Repository map

```
contracts/    the Intelligent Contract
tests/        contract tests, live-contract checks, static checks, fixtures, GenVM shim
src/          keyless reader, address registry, database layer
deployments/  address registry per network
samples/      unpopulated inputs for a live run
templates/    claim brief, deployment checklist, live test report, manual test checklist
docs/         architecture, contract API, deployment, configuration, live testing, manual testing
skill/        agent skill for registering and verifying a claim
scripts/      one-command check, secret scan, live read and write helpers
```

## Configuration

Where the contract lives is decided in exactly one place:
[deployments/registry.json](deployments/registry.json), overridable at run time
with environment variables. The database is optional. Every variable, its
purpose and its precedence are listed in
[docs/configuration.md](docs/configuration.md).

## Status

| Item | State |
| --- | --- |
| Contract tests | 52 passing, live checks skipped until `CONTRACT_ADDRESS` is set |
| Static checks | repository layout, docs, samples, single address source |
| Reader build | `npm run build` |
| Studionet deployment | `0x0F6F42A84d8D52b5dF7397a20E3f5b7717A524C1`, finalised 11 Dec 2026 |

## Limitations (honest)

* **The verdict is only as good as the pages and the model.** A language model
  labels each page; validators can disagree, which triggers the network's own
  re-evaluation.
* **Pages that need a login, or that stay empty after rendering, come back
  `UNUSABLE`** and push the case towards `UNKNOWN`.
* **The official host list is a small built-in seed**, not a decentralised
  registry. Other hosts are flagged `unlisted`.
* **Not legal or financial advice.** It reports what the listed pages said at
  fetch time.
* **Unit tests replace the web and the model with fixtures.** They check
  parsing, aggregation, safety rules and consensus logic; they do not prove
  model quality.
* **A redeployed contract starts empty.** A new address has its own case index;
  the reader shows it rather than guessing.

## Licence

MIT. See [LICENSE](LICENSE).
