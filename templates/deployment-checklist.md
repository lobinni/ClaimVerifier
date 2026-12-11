# Deployment checklist

Run this top to bottom. Tick nothing you have not actually observed.

## Before deploying

- [ ] Contract parses: `python3 -c "import ast,pathlib;ast.parse(pathlib.Path('contracts/claim_verifier.py').read_text())"`
- [ ] Contract tests pass: `python3 -m pytest tests -q`
- [ ] No secret in the tree: `python3 scripts/scan_secrets.py`
- [ ] The dependency pin on line one is unchanged
- [ ] The constructor still takes no arguments

## Deploying

- [ ] Target network chosen and noted: FILL network name
- [ ] Contract file pasted unchanged into Studio
- [ ] Constructor arguments left empty
- [ ] Deployment finalised
- [ ] Address copied exactly once, from the deployment result

## Publishing the address

- [ ] `deployments/registry.json` entry updated with `address`, `status`, `deployedAt`, `deployTx`, `registeredBy`
- [ ] `status` reads `deployed`
- [ ] No literal address written into any file under `src/`
- [ ] `./scripts/check.sh` passes

## Confirming

- [ ] `node scripts/read_case.mjs --info` returns contract version `1.0.0`
- [ ] `node scripts/read_case.mjs --info` returns bundle version `cv-evidence-v1`
- [ ] `node scripts/read_case.mjs --list` returns the case list you expect
- [ ] The reader shows the same address on its deployments view
- [ ] An environment override, if used, was tested and then removed

## Record

| Field | FILL |
| --- | --- |
| Date | |
| Network | |
| Deployer account | |
| Address | |
| Deployment transaction | |
| Reader verified by | |
