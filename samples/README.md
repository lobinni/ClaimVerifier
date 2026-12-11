# Samples

Unpopulated inputs for a live run. Nothing here has ever been sent to a
contract, and nothing here is loaded by the application at runtime.

| File | Used by | Purpose |
| --- | --- | --- |
| `register-case.json` | `scripts/write_case.mjs --register`, or the desk form | a claim ready to be filled in and registered |
| `revoke-case.json` | `scripts/write_case.mjs --revoke` | a scratch case ready to be revoked |

## Rules the samples already satisfy

Every placeholder in these files exists to be replaced. The contract rejects
anything else, and a static test fails the build if a sample is ever populated
with a worked example:

* `caseId` matches `^[a-z0-9][a-z0-9._-]*$` and is unique per contract.
* `claim` will be 16–600 characters once filled in.
* `sources` holds one to five absolute HTTPS URLs with no credentials, no
  IP-literal host and no whitespace.

## Using one from the command line

1. Copy the file somewhere outside the repository, or edit it in place.
2. Replace every value marked `REPLACE_ME`.
3. Send it — copy the line from [../docs/live-testing.md](../docs/live-testing.md).
4. Read it back the same way.

The full walkthrough is in [../docs/live-testing.md](../docs/live-testing.md).

## Using one for a manual, click-through run

No command line needed:

1. Open the reader and look at **Form 01**.
2. Type the `caseId` from `register-case.json` into the case identifier field.
3. Type the claim into the claim field — it must be sixteen characters or more.
4. Paste the sources into the source rows; add up to five.
5. Watch the claim digest in the header update as you type.
6. Save the draft, then open the certificate from the confirmation panel.

To see what a *rejected* draft looks like, deliberately break one rule at a
time — a capital letter in the identifier, a claim under sixteen characters, a
source that does not use a secure address. Each should produce an English
sentence, never an error code.

For the rest of the click-through pass, use
[../docs/manual-testing.md](../docs/manual-testing.md) and record the result
in `../templates/manual-test-checklist.md`.

## Where the address comes from

Samples deliberately contain no address. The reader and the command line
helpers both resolve it from `deployments/registry.json`, or from an
environment override — see [../docs/configuration.md](../docs/configuration.md).
