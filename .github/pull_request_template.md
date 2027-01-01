## Description
<!--- What does this PR do and why? Link the spec/issue it addresses. -->

Closes #

## Governance
<!--- specs-v2 001/015 FR-008: read before opening the PR. -->
- [Constitution](https://github.com/EQXPay/eqx-platform/blob/main/specs-v2/CONSTITUTION.md)
- [Spec-Kit constitution](https://github.com/EQXPay/eqx-platform/blob/main/.specify/memory/constitution.md)
- [Security baseline](https://github.com/EQXPay/eqx-platform/blob/main/docs/security/baseline.md)

## Type of Change
<!--- Put an `x` in all the boxes that apply: -->
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] Breaking change (fix or feature that would cause existing functionality to change)
- [ ] Code refactor
- [ ] Build configuration change
- [ ] Documentation
- [ ] Chore

## Testing and Quality Control
<!--- All must pass before requesting review. -->
- [ ] `pnpm typecheck` passes
- [ ] `pnpm test` passes
- [ ] `pnpm build` passes
- [ ] **New/changed logic is covered by tests** (test-first)

## Checklist
- [ ] `api-reference/openapi.json` and `webhooks/events.json` are not hand-edited (they come from eqx-core CI)
- [ ] Documentation matches the current eqx-core contract
- [ ] No sensitive data (PII, secrets, keys) is exposed in code, logs, or tests
- [ ] Changes are consistent with `specs-v2/` (source of truth)
- [ ] Self-reviewed; complex/hard-to-understand areas are commented
