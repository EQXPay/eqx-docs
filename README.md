# eqx-docs

Mintlify developer portal for the EQXPay API. `docs.json` is the only navigation file (the old `mint.json` is retired).

## Authored versus generated

| Path | Owner | Edit by hand |
|---|---|---|
| `*.mdx`, `docs.json`, `images/`, `scripts/` | this repo | yes |
| `api-reference/openapi.json` | CI, generated from `eqx-core` (`scripts/export-openapi.ts`) | never |
| `webhooks/events.json` | CI, generated from `eqx-core` (`scripts/export-webhook-catalog.ts`) | never |

The two generated files are produced by the `publish-integrator-openapi.yml` workflow in the platform repository and overwritten on every run, so a hand edit does not survive. Fix the source in `eqx-core` (controllers, DTOs, webhook catalog) instead. `webhooks/events.json` appears after the first successful run of that workflow; it is not committed before then.

Known gap (tracked outside this repo, blocks CI publishing): the pnpm aliases `openapi:export:integrator` and `webhook:export:catalog` that the workflow calls are not wired in `eqx-core/package.json`, so the workflow cannot produce the artefacts until they are.

## Checks

```bash
node scripts/check-nav.mjs   # every .mdx is in docs.json, every nav entry has a file, no mint.json
```

Preview locally with `mint dev` (Mintlify CLI) from this directory.
