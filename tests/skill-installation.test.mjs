import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const a = resolve('../.agents/skills/technical-documentation');
const b = resolve('../.claude/skills/technical-documentation');
const skip = !existsSync(a) && !existsSync(b) ? 'Parent workspace skills are outside a standalone docs checkout.' : false;

test('Claude and Codex receive identical, EQX-adapted documentation skills', { skip }, () => {
  for (const file of readdirSync(a, { recursive: true, withFileTypes: true }).filter(f => f.isFile())) {
    const relative = resolve(file.parentPath, file.name).slice(a.length + 1);
    assert.equal(readFileSync(`${a}/${relative}`, 'utf8'), readFileSync(`${b}/${relative}`, 'utf8'), relative);
  }
  const skill = readFileSync(`${a}/SKILL.md`, 'utf8');
  assert.match(skill, /specs-v2\/GLOSSARY\.md/);
  assert.match(skill, /eqx-docs/);
  assert.doesNotMatch(skill, /Nexus overrides|Plain Markdown only|008\/003/);
  assert.ok(readFileSync(`${a}/LICENSE`, 'utf8').length);
});
