# Publishing to GitHub and Vercel

This file is the operational runbook for pushing the repository and deploying
it to Vercel **without a database URL**. It is deliberately kept out of the
README.

## 1. Push to GitHub

Run from the project root. Replace the placeholder remote with your own.

```bash
git init -b main
git add .
git commit -m "Claim Verifier: contract, reader, docs"
git remote add origin git@github.com:<your-account>/<your-repo>.git
git push -u origin main
```

If the remote already exists and you only want to publish the current state:

```bash
git add .
git commit -m "Claim Verifier: publish deployment record"
git push origin main
```

Verify what is about to leave your machine first — the secret scan is part of
the one-command check:

```bash
./scripts/check.sh
```

`.gitignore` already excludes `.env`, `.env.*` (except `.env.example`),
`node_modules/`, `.next/`, `.venv/`, caches and Python bytecode. Nothing in
`deployments/`, `samples/`, `templates/` or `docs/` carries a key.

## 2. Deploy to Vercel without a database URL

The reader treats the database as optional, so a Vercel project can be created
with **no** environment variables at all and will still read the live contract.

### Option A — import the repository (recommended)

1. Open <https://vercel.com/new> and import the GitHub repository.
2. Leave the framework preset as **Next.js**. Vercel detects it from
   `package.json`; no build override is required.
3. On the **Environment Variables** page add nothing for the database. Leave
   `DATABASE_URL` unset.
4. Optionally add the two reader overrides — only if you do not want to use the
   deployment record:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_GENLAYER_NETWORK` | `studionet` |
   | `NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS` | `0x0F6F42A84d8D52b5dF7397a20E3f5b7717A524C1` |

5. Press **Deploy**.

### Option B — from the command line

```bash
npm install -g vercel
vercel login
vercel --prod
```

Accept the defaults when prompted. To pin the project settings instead of
answering prompts, create `vercel.json` at the repository root:

```json
{
  "framework": "nextjs",
  "buildCommand": "next build",
  "outputDirectory": ".next",
  "installCommand": "npm install"
}
```

## 3. Build settings reference

| Setting | Value |
| --- | --- |
| Framework preset | Next.js |
| Build command | `next build` |
| Install command | `npm install` |
| Output directory | `.next` (handled by the preset) |
| Node version | 18 or newer |
| `DATABASE_URL` | **not set** |
| `NEXT_PUBLIC_GENLAYER_NETWORK` | optional, defaults to `studionet` |
| `NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS` | optional, defaults to the record |

TypeScript and route types are generated during the build, so no separate
codegen step is needed.

## 4. What a database-less deployment does

| Endpoint | Behaviour without `DATABASE_URL` |
| --- | --- |
| `/api/health` | `200` with `"database": "not configured"` |
| `/api/status` | `200`, contract reads still performed, `database: false` |
| `/api/cases` (GET) | `200` with an empty list and `database: false` |
| `/api/cases` (POST) | `503` with the sentence explaining drafts are disabled |
| `/api/cases/[id]` (GET) | reads the contract; a local-only draft simply will not exist |
| `/api/cases/[id]/action` | `503` explaining there is no local row to act on |

The desk page shows *This deployment runs without a local index* in place of
the register, and the guide, deployment records and verification console are
unaffected.

## 5. Enabling the database later

If you decide you want drafts after all:

1. Create a PostgreSQL instance (Vercel Postgres, Neon, Supabase, or your own).
2. Add `DATABASE_URL` to the project's environment variables.
3. Redeploy.
4. Apply the schema from a machine that can reach the database:

```bash
npx drizzle-kit push
```

No code change is required; the connection is opened on first use.

## 6. Updating the contract address later

Edit `deployments/registry.json`, commit, push. Vercel redeploys on push and
the reader picks the new address up on the next request. For a one-off preview
without touching the repository, set `NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS` in
the project's environment variables instead.

## 7. Post-deploy verification

Open the deployed site and confirm, in order:

1. The desk status card reads *On record* with contract version `1.0.0` and
   evidence bundle `cv-evidence-v1`.
2. The deployments page lists Studionet as *deployed*.
3. The verification console returns a certificate for a case identifier that
   exists on the contract, and a plain-English *No such case* for one that does
   not.
4. `/api/health` answers `200`.
