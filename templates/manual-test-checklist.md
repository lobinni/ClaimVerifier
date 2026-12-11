# Manual test checklist

One sheet per pass over the reader. Tick only what you actually observed.

## Session

| Field | FILL |
| --- | --- |
| Date | |
| Deployed URL | |
| Network | |
| Contract address read from the record | |
| Browser and version | |
| Database configured? | FILL yes / no |
| Tester | |

## 1. Desk

| Check | Expected | Observed | Pass |
| --- | --- | --- | --- |
| TODO: status chip | On record when a deployment exists | | |
| TODO: contract version | 1.0.0 | | |
| TODO: evidence bundle | cv-evidence-v1 | | |
| TODO: address copy control | Flips to Copied, then back | | |
| TODO: left rail | Wide windows only, green dot when deployed | | |

## 2. Drafting

| Check | Expected | Observed | Pass |
| --- | --- | --- | --- |
| TODO: capitalised identifier | English sentence, not a code | | |
| TODO: claim under sixteen characters | Refused with a sentence about length | | |
| TODO: non-secure source | Refused with a sentence about secure addresses | | |
| TODO: sixth source | Add button disappears at five | | |
| TODO: claim digest | Changes while typing | | |
| TODO: valid save | Green panel with identifier and digest | | |

## 3. Console

| Check | Expected | Observed | Pass |
| --- | --- | --- | --- |
| TODO: known identifier | Registered, no stamp, empty evidence | | |
| TODO: unknown identifier | Plain-English not-found panel | | |
| TODO: run verification | Confirmation sentence, new timeline entry | | |
| TODO: read after finalisation | Verified, stamp, reason in words | | |

## 4. Certificate

| Check | Expected | Observed | Pass |
| --- | --- | --- | --- |
| TODO: claim setting | Display serif, large | | |
| TODO: evidence table | Heavy header rule, hairline rows, five columns | | |
| TODO: long address | Truncates with an ellipsis | | |
| TODO: timeline | Rule draws in, newest first, UTC timestamps | | |
| TODO: source links | Open in a new tab | | |
| TODO: narrow viewport | Table scrolls, does not overflow | | |

## 5. Guide and records

| Check | Expected | Observed | Pass |
| --- | --- | --- | --- |
| TODO: copy controls | Flip to Copied and revert | | |
| TODO: body text | No command, code block or raw address printed | | |
| TODO: safety rails table | Eight attempts listed | | |
| TODO: troubleshooting table | Six symptoms listed | | |
| TODO: active network row | Tinted, with a chip | | |
| TODO: deployed network | Address copyable, state deployed | | |
| TODO: other networks | Awaiting deployment, with a note | | |

## 6. Without a database

| Check | Expected | Observed | Pass |
| --- | --- | --- | --- |
| TODO: health endpoint | 200, database reported as not configured | | |
| TODO: status card | Still on record | | |
| TODO: register | Runs-without-a-local-index panel, not an error | | |
| TODO: console | Still reads a real case | | |
| TODO: drafting | One sentence explaining drafts are disabled | | |

## 7. Accessibility

| Check | Expected | Observed | Pass |
| --- | --- | --- | --- |
| TODO: keyboard order | Follows visual order, visible focus ring | | |
| TODO: headings | One h1 per page, descending order | | |
| TODO: colour | Never the only signal for a state | | |
| TODO: table headers | Associated with their columns | | |
| TODO: images | Empty alternative text when decorative | | |
| TODO: reduced motion | Nothing slides or stamps | | |

## Findings

TODO: what broke, on which step, with the exact text you saw.

## Follow-ups

TODO: owner and due date for each fix.
