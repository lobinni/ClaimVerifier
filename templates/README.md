# Templates

Fill-in sheets for a real run. None of them ship with an answer in it, and a
static test fails the build if one is ever populated with a worked example.

| File | Use it when | Filled by |
| --- | --- | --- |
| `claim-brief.md` | Before registering anything | You, before the run |
| `deployment-checklist.md` | Publishing a new contract or a new address | You, during a deployment |
| `live-test-report.md` | Driving the contract from the terminal | You, during [../docs/live-testing.md](../docs/live-testing.md) |
| `manual-test-checklist.md` | Clicking through the reader | You, during [../docs/manual-testing.md](../docs/manual-testing.md) |

## Order of use

1. **claim-brief** — decide what you are asking and which pages should settle
   it. If a field cannot be answered, the claim is not ready.
2. **deployment-checklist** — only if you are publishing a contract or moving
   an address. The reader never needs a redeploy to point somewhere new.
3. **manual-test-checklist** — confirm the reader itself behaves before you
   trust what it shows you.
4. **live-test-report** — record the contract run: case identifiers, verdicts,
   reasons, wall-clock times, surprises.
5. **claim-brief** again for the next claim.

## Rules every template keeps

* Every field starts as `TODO`, `FILL` or a dashed line. Nothing is pre-answered.
* No address, no transaction hash and no case identifier is baked in — those
  come from `deployments/registry.json` and from your own run.
* Each sheet has a sign-off or follow-ups section, so a pass without a named
  owner does not count as finished.
