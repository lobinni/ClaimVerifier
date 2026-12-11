# Evidence bundle `cv-evidence-v1`

Every stored verdict carries an evidence bundle. The bundle exists so a reader
can check *why* a verdict says what it says without trusting the summary
alone.

## Shape

```json
{
  "bundle": "cv-evidence-v1",
  "case_id": "string",
  "verdict": "SUPPORTS | CONTRADICTS | MIXED | UNKNOWN",
  "reason": "EXPLICIT_SUPPORT | EXPLICIT_DENIAL | SOURCES_DISAGREE | NOT_ADDRESSED | EVIDENCE_INSUFFICIENT | NO_OFFICIAL_SOURCE",
  "status": "VERIFIED | REVOKED",
  "sources": [
    {
      "url": "string",
      "host": "string",
      "status": "USABLE | UNUSABLE",
      "host_trust": "official | unlisted",
      "label": "SUPPORTS | CONTRADICTS | SILENT",
      "sha256": "64 hex characters, empty when the page was unusable",
      "excerpt": "at most 280 characters of extracted text",
      "chars": 0
    }
  ]
}
```

## Field notes

**`sha256`** is the digest of the extracted visible text for that page, before
trimming. Two validators that read identical text compute the same digest, so
a changed digest means the page changed between fetches.

**`excerpt`** is a short human-readable window. It is deliberately excluded
from the consensus key: two validators may capture different windows of the
same page without disagreeing about the verdict.

**`status`** records whether the page could be read at all. A page that
returns an error, or whose rendered text is under forty characters, is
`UNUSABLE` and never contributes a label.

**`host_trust`** records whether the hostname was on the official list at
verification time. Unlisted pages are kept as evidence, but only official
pages can move a verdict off `UNKNOWN`.

**`label`** is the model's per-page answer. It is stored for the reader and
excluded from the consensus key; the verdict and reason code derived from it
are part of the key.

## What is deliberately not in the bundle

* The raw HTML of a page.
* The prompt that was sent to the model.
* Model chain-of-thought or free-form reasoning.
* Wall-clock timestamps, which are not reproducible across validators.

Timing is available from the transaction instead.

## Compatibility

The reader checks `bundle` before rendering. An unrecognised value renders as
an explicit "unsupported evidence format" state rather than a partially
parsed table, so a future `cv-evidence-v2` cannot be misread as v1.
