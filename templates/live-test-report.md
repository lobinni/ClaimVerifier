# Live test report

One report per live run. Write it while the run is fresh; the interesting
failures are the ones you forget.

## Run

| Field | FILL |
| --- | --- |
| Date | |
| Network | |
| Contract address | |
| Contract version reported by `--info` | |
| Tester | |

## Cases

| Case id | Claim in one line | Sources | Verdict | Reason | Wall clock for `verify_case` | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| TODO | | | | | | |
| TODO | | | | | | |
| TODO | | | | | | |

## Safety rails exercised

| Action attempted | Expected rejection | Observed | Pass |
| --- | --- | --- | --- |
| TODO: non-HTTPS source | `SOURCE_NOT_HTTPS` | | |
| TODO: six sources | `SOURCES_TOO_MANY` | | |
| TODO: duplicate case id | `CASE_ALREADY_EXISTS` | | |
| TODO: short claim | `CLAIM_TOO_SHORT` | | |
| TODO: owner-only method from a non-owner | `NOT_OWNER` | | |

## Unreadable and silent sources

| Case id | Situation | Expected | Observed |
| --- | --- | --- | --- |
| TODO | every page failed to load | `UNKNOWN` / `EVIDENCE_INSUFFICIENT` | |
| TODO | pages loaded but never mention the claim | `UNKNOWN` / `NOT_ADDRESSED` | |
| TODO | only unlisted hosts had an answer | `UNKNOWN` / `NO_OFFICIAL_SOURCE` | |

## Verdict quality

TODO: for each case, did the verdict match what a careful human reader would
conclude from the same pages? Quote the sentence that decided it.

## Surprises

TODO: anything that took longer than expected, produced a surprising reason
code, or would have been invisible without this report.

## Follow-ups

TODO: contract changes, host list changes, docs changes — with an owner each.
