# Configuration

Every setting, what it does, and which layer reads it. Nothing else in the
repository carries configuration.

## Address and network

| Variable | Read by | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS` | reader | Wins over the deployment record |
| `NEXT_PUBLIC_GENLAYER_NETWORK` | reader | Selects the network; must be a key of the record |
| `CONTRACT_ADDRESS` | `scripts/` helpers | Wins over the deployment record for the command line |
| `GENLAYER_NETWORK` | `scripts/` helpers | Selects the network for the command line |

The record itself lives at `deployments/registry.json`. Its `defaultNetwork`
is used when no environment variable names a network.

### Precedence

**Reader:** environment address → record entry for the selected network →
`null`, rendered as *awaiting deployment*.

**Command line:** `--address` → `CONTRACT_ADDRESS` → record entry for
`--network`, or `GENLAYER_NETWORK`, or `defaultNetwork`.

Both paths decode the same file, so the reader and the command line helpers
can never point at different contracts.

### Current record

| Network | Chain | Address | State |
| --- | --- | --- | --- |
| studionet | 61999 | `0x0F6F42A84d8D52b5dF7397a20E3f5b7717A524C1` | deployed |
| studio-devnet | assigned at runtime | — | awaiting deployment |
| localnet | assigned at runtime | — | awaiting deployment |

Changing an address is: edit the record, save, reload. No source file changes.

## Signing (writes only)

| Variable | Purpose |
| --- | --- |
| `GL_PRIVATE_KEY` | Inline signing key for write transactions |
| `GL_PRIVATE_KEY_FILE` | Path to a file outside the repository holding the key |

Reads never need either. When neither is set, the reader still works and every
write control is disabled with an explanation rather than failing silently.

Rules the reader enforces before it will use a key: it must be 32 bytes of
hexadecimal, with or without a `0x` prefix. It is read at run time, never
persisted, never logged, and never written to disk by any script in this
repository.

## Database (optional)

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string for the local index |

The database is **not required**. Without it:

| Still works | Switched off |
| --- | --- |
| Reading a case and its verdict from the contract | Drafting a claim |
| The verification console | The list of claims in progress |
| Deployment records and the guide | Timeline rows written by this desk |
| Contract status and version | Action buttons that need a local row |

The desk shows *This deployment runs without a local index* instead of an
empty list, and the API reports `DATABASE_MISSING` in plain English rather
than a stack trace. The connection is opened on first use, so importing the
application never touches the database.

With a database, apply the schema once:

```bash
npx drizzle-kit push
```

## Reader behaviour

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | see above |
| `NODE_ENV` | set by the platform; only used to decide connection sharing |

## Where settings are *not*

* Not in `package.json`.
* Not in any file under `src/` other than `src/config/registry.ts`, which only
  reads the record and the two `NEXT_PUBLIC_` variables.
* Not in `.env.example` as populated values — the example ships empty.
