# Developer documentation revamp

## Reader and outcome

An integrator can understand EQX, authenticate in a sandbox, choose a payment flow, implement it from the reference, handle failures, and prepare for production. Treasury concepts are separated from integrator operations.

## Reference review

The Yellow Card sitemap and documentation index were fetched on 2026-12-05. All 159 unique sitemap URLs returned HTTP 200: 50 guides, 73 reference pages, 9 recipes, 26 changelog pages, and the homepage. The reference is used for information architecture and interaction quality, not copied text or claims about EQX coverage.

## Platform decision

EQX selected Fumadocs on Next.js. The developer portal uses EQX monochrome brand assets and original components informed by 21st.dev. The release is ready for local review. No production domain or hosting change was made.

## Source policy

- `specs-v2/GLOSSARY.md` governs product terminology.
- `specs-v2/009-modules-frontend-surfaces/007-feature-developer-docs-portal` governs documentation coverage and generated boundaries.
- The endpoint reference is regenerated from the checked-out backend Swagger metadata without starting services or connecting to a database.
- The checkout still implements legacy wire paths such as `/v1/api/quotes`, `/v1/api/beneficiaries`, and `/v1/collections`. Guides use the product terms Sends, Recipients, and Receives but must not present planned renamed routes as callable.
- Generated webhook events distinguish active from planned. Documentation does not turn a planned event into a shipped feature.
- No package installation instructions for unpublished EQX SDKs and no claim that docs MCP executes payments.

## Tasks and acceptance

- [x] Inventory every Yellow Card sitemap URL and inspect its information structure.
- [x] Install and verify identical technical-documentation skills for Claude and Codex.
- [x] Write failing documentation and browser acceptance tests before implementation.
- [x] Complete branded home, guides, recipes, reference, and changelog navigation.
- [x] Rewrite the developer journey from specs and verify concrete examples against backend DTOs.
- [x] Generate the integrator API reference and link the authentication guide. Exclude dashboard and operator routes.
- [x] Preserve old documentation URLs with explicit redirects.
- [x] Provide working search, page copying, Markdown exports, and read-only documentation MCP.
- [x] Verify keyboard navigation, accessibility, mobile widths, dark mode, internal links, and unknown routes.
- [x] Run production build and automated tests; inspect the rendered result through Chrome MCP.
- [x] Record validation output, source gaps, and deployment instructions.

Historical Mintlify-only configuration requirements in the draft portal spec are superseded by the user-authorized platform selection. The underlying requirements for coverage, provenance, and discoverability remain.


## Verification

- Run `pnpm test`, `pnpm typecheck`, `pnpm build`, and `pnpm test:e2e` before release.
- The generated contract includes 28 integrator operations in this snapshot. Review it against the deployed API before publishing.
- The API playground tests use a mock sandbox response. Live calls require workspace credentials and a sandbox URL that allows browser requests from the docs origin.
