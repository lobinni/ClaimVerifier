# Manual testing

A click-through pass over the reader with no command line. Use it to verify a
fresh deployment, a redesign, or a change to the address registry. Nothing here
requires a wallet for reading, and nothing here invents example data: every
case you look up is one you created during the pass.

Pair it with [live-testing.md](live-testing.md), which drives the contract from
the terminal.

## Before you start

| Check | Expected |
| --- | --- |
| The reader loads | Cream page, black rules, no layout shift |
| The rail down the left edge | Present on a wide window, hidden on a narrow one |
| Fonts | A high-contrast serif for headings, a plain sans for text, a monospace face for identifiers |
| Reduced motion | With the OS setting on, nothing slides or stamps; content is simply present |

## 1. The desk

1. Open the home page.
2. Read the headline and the four small-caps fields beneath the buttons. They
   state the evidence format, that four verdicts exist including unknown, the
   source range, and that reads need no key.
3. Confirm the status card on the right shows the network, the shortened
   contract address with a copy button, contract version, evidence bundle, the
   number of cases on chain, the owner, and whether a signing key is
   configured.
4. Press the address copy button. It should read *Copied* briefly and return to
   *Copy address*.

**Failure looks like:** a red *Awaiting deployment* chip when a deployment
record exists, or a permanent *No contract address is configured*.

## 2. Drafting a claim

1. In **Form 01**, type an identifier with a capital letter. An English
   sentence should appear immediately under the field explaining the character
   rule — not an error code.
2. Type a claim shorter than sixteen characters. The form should refuse it with
   a sentence about length.
3. Add a source that does not use a secure address. Same treatment.
4. Add a sixth source. The *Add another source* button should disappear at
   five.
5. Correct everything to a valid claim with one to five secure pages. The
   claim digest in the header should change as you type.
6. Save. A green panel should confirm the draft with its identifier and
   digest, and offer a link to the certificate.

**Failure looks like:** a raw identifier such as `SOURCE_NOT_HTTPS` anywhere on
the page, or a save that silently does nothing.

## 3. The verification console

1. In **Form 02**, look up the identifier you just saved. You should get
   status *Registered*, no stamp, no reason, an empty evidence table and a
   timeline with a draft entry.
2. Look up an identifier that does not exist. You should get a plain-English
   *No such case* panel with a way back to the console — never a blank card.
3. If a signing key is configured and the case is registered, press **Run
   verification**. The confirmation should say validators are reading the
   pages, and the timeline should gain a verification entry.
4. Read the case again after the transaction finalises: status *Verified*, a
   rotated stamp, the reason in words, one evidence row per source.

**Failure looks like:** a verdict appearing before verification was requested,
or an action button that does nothing when it is disabled.

## 4. The certificate

Open any case from the register.

1. The claim is set large in the display serif; the status and verdict chips
   sit above it.
2. The four summary fields — registered, on chain, pages read, digest — are
   aligned on one baseline.
3. The evidence table has a heavy rule under its header, hairlines between
   rows, and five columns: source page, host standing, readable, what it said,
   text digest. Long addresses truncate with an ellipsis rather than wrapping.
4. The activity timeline draws its vertical rule as it appears, newest entry
   first, with absolute UTC timestamps.
5. The record panel lists every source as a link that opens in a new tab.

**Failure looks like:** a table that overflows its container on a phone (it
should scroll horizontally), or an excerpt that runs into the next column.

## 5. The guide

1. Every step has a number, a title, prose, and where relevant a copy control.
2. Press each copy control. It should read *Copied to the clipboard* and
   revert after a moment.
3. Confirm the page never prints a command, a code block or a raw address in
   its body text — the copy controls are the only way those values leave the
   page.
4. The safety-rails table lists eight attempts and what each should produce.
5. The troubleshooting table lists six symptoms and their likely causes.

## 6. Deployment records

1. The active network row is tinted and carries a chip.
2. Studionet shows the deployed address with a copy button and the state
   *deployed*.
3. The other networks show *awaiting deployment* and an explanatory note.
4. The panel above the table states which network is active and whether the
   address came from the record or from an environment override.
5. The explorer link opens the address page on the block explorer.

## 7. Without a database

Unset `DATABASE_URL` and restart.

1. `/api/health` still answers `200` and reports the database as not
   configured.
2. The desk status card still reads *On record*.
3. The register shows *This deployment runs without a local index* with a link
   to the guide, not an error.
4. The console still reads a real case from the contract.
5. Drafting reports, in one sentence, that drafts are disabled here.

## 8. Accessibility and polish

| Check | Expected |
| --- | --- |
| Keyboard | Tab order follows the visual order; every control has a visible focus ring |
| Headings | One `h1` per page, sections descend in order |
| Colour | Green means approved, red means revoked or rejected, amber means waiting; no state is signalled by colour alone |
| Tables | Header cells are associated with their columns; horizontal scroll on narrow screens |
| Images | Decorative images carry empty alternative text and never sit under body copy without a scrim |
| Motion | All animation respects the reduced-motion setting |

## Recording the pass

Copy `templates/manual-test-checklist.md` and fill it in while the run is
fresh. For the contract side of the same session, use
`templates/live-test-report.md`.
