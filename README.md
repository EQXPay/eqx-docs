# EQX Pay developer documentation

This Fumadocs and Next.js portal serves EQX integration guides, recipes, the OpenAPI reference, release notes, and read-only documentation tools for AI clients.

Run on Node.js 24 with pnpm:

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm typecheck
pnpm test:e2e
pnpm build
```

Open http://localhost:3016. Edit guides in `content/docs/` and add each page to the nearest `meta.json`. Run `pnpm test` to catch missing pages, duplicate entries, and folders omitted from navigation. To edit MDX in a visual browser editor, run `pnpm docs:editor`. Fumadocs Studio is an optional community tool. Review its changes in Git before publishing.

Use `specs-v2/GLOSSARY.md` and the governing specs for product behavior. The page frontmatter records provenance. Check examples against the backend snapshot and preserve exact wire paths even where product names have changed.

Treat `api-reference/openapi.json` and `webhooks/events.json` as generated files. Make contract changes in `eqx-core` so the next export preserves them.

Regenerate both OpenAPI copies, `webhooks/events.json`, and the API page index with `pnpm generate:contracts` from a checkout with `../eqx-core` and its dependencies installed. For another checkout, set `EQX_CORE_PATH`. The exporter uses the controller’s integrator audience and the documented workspace operations for Receives and Hosted Checkout. Dashboard account management and hosted-page token routes are excluded. Review changes before publishing. The public contract is also available at `/openapi.json`.

Host Next.js with `pnpm build` and `pnpm start`. Search and `/mcp` require a server runtime. Existing public doc paths are mapped in `lib/redirects.json`.

API operations use versioned URLs such as `/reference/v1/sends/getroutes`. Each published version also has a schema at `/openapi/<version>`. Before regenerating the contract for a new major version, save and register the outgoing contract and catalog in `lib/reference-versions.ts`. Register the new snapshot with its first operation and release status. The reference entry point opens the highest stable version, and existing unversioned operation links resolve to v1.

The API playground uses the reference's sandbox URL. To supply a deployed sandbox URL, set `EQX_SANDBOX_API_BASE` when generating the contracts. Requests are sent by the reader's browser. Verify CORS from the docs origin and confirm that an authenticated read-only request succeeds before publishing the generated server URL.

Component references for the original EQX home design include the [21st.dev Bento Grid Hero](https://preview.21st.dev/%40ln-dev7/components/bento-02) and [21st.dev terminal bento grid](https://mcp.21st.dev/%40arihantcodes_1f7b8c4d/components/bento-grid). Assets come from the provided EQX Pay brand package.

See [the revamp notes](maintenance/revamp-plan.md) for the reference audit and implementation scope.
