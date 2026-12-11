# Claim brief

Fill this in before you register anything. If a field cannot be answered, the
claim is not ready to be put on chain.

## Case id

TODO: lower-case, dash-separated, unique on the contract you are targeting.

## The claim

TODO: one sentence, present tense, falsifiable by a reader with a browser.
Sixteen to six hundred characters.

Avoid claims that need a login, a paywall, a private dataset or an opinion.
If two reasonable readers could disagree about whether a page settles it, the
verdict will be `MIXED` or `UNKNOWN`, which is correct but not informative.

## Why this claim

TODO: one paragraph. What decision depends on the answer?

## Sources

| # | URL | Why this page settles it | Expected to load without an account? |
| --- | --- | --- | --- |
| 1 | TODO | TODO | TODO |
| 2 | TODO | TODO | TODO |
| 3 | TODO | TODO | TODO |

Rules the contract enforces for you: absolute HTTPS, no credentials in the
URL, no IP-literal host, no whitespace, at most five, all distinct.

At least one source must be on the official host list, or the verdict will be
`UNKNOWN` / `NO_OFFICIAL_SOURCE`. Check with
`node scripts/read_case.mjs --info` and the official host list it returns.

## The answer you expect

TODO: `SUPPORTS`, `CONTRADICTS`, `MIXED` or `UNKNOWN`, and the reason code you
think it should carry.

## What would change your mind

TODO: the specific sentence on a specific page that would flip the verdict.

## Sign-off

| Field | Value |
| --- | --- |
| FILL: author | |
| FILL: date | |
| FILL: contract address read from the registry | |
