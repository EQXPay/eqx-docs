import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);

test('every guide has provenance, a useful description, and a reachable navigation entry', () => {
  const files = walk('content/docs').filter(f => /\.mdx?$/.test(f));
  assert.ok(files.length >= 30, 'Full developer journey, not only a landing page');
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const field of ['title', 'description', 'sources', 'type']) assert.match(text, new RegExp(`^${field}:`, 'm'), `${file}: ${field}`);
    assert.doesNotMatch(text, /TODO\(verify\)|npm install @eqx\/sdk|pip install eqx-sdk/);
    const meta = JSON.parse(fs.readFileSync(path.join(path.dirname(file), 'meta.json'), 'utf8'));
    assert.ok(meta.pages.includes(path.basename(file).replace(/\.mdx?$/, '')), `${file} is navigable`);
  }
});

test('each Fumadocs navigation file lists its pages and folders exactly once', () => {
  for (const file of walk('content/docs').filter(file => path.basename(file) === 'meta.json')) {
    const { pages } = JSON.parse(fs.readFileSync(file, 'utf8'));
    const entries = fs.readdirSync(path.dirname(file), { withFileTypes: true })
      .filter(entry => entry.isDirectory() || /\.mdx?$/.test(entry.name))
      .map(entry => entry.isDirectory() ? entry.name : path.parse(entry.name).name);
    assert.deepEqual([...pages].sort(), entries.sort(), file);
  }
});

test('legacy links have explicit destinations and Mintlify has one successor', () => {
  const redirects = JSON.parse(fs.readFileSync('lib/redirects.json', 'utf8'));
  for (const old of ['/introduction', '/quickstart', '/concepts/beneficiaries', '/concepts/payouts', '/concepts/collections', '/ai-integrations']) assert.ok(redirects[old], old);
  assert.equal(fs.existsSync('mint.json'), false);
  assert.equal(fs.existsSync('docs.json'), false);
});

test('public API contract excludes admin operations and all operations get reference pages', () => {
  const spec = JSON.parse(fs.readFileSync('api-reference/openapi.json', 'utf8'));
  const catalog = JSON.parse(fs.readFileSync('lib/api-catalog.json', 'utf8'));
  const methods = ['get', 'post', 'patch', 'put', 'delete'];
  const ops = Object.entries(spec.paths).flatMap(([url, item]) => methods.filter(m => item[m]).map(m => ({ url, method:m, op:item[m] })));
  assert.ok(ops.length > 0);
  assert.equal(catalog.length, ops.length);
  assert.equal(new Set(catalog.map(o => o.slug)).size, catalog.length);
  for (const { url, method } of ops) {
    assert.doesNotMatch(url, /\/admin\/|\/risk\/signals/);
    assert.ok(catalog.some(o => o.path === url && o.method === method));
  }
});

test('the developer contract publishes integration operations and excludes first-party routes', () => {
  const spec = JSON.parse(fs.readFileSync('api-reference/openapi.json', 'utf8'));
  for (const route of Object.keys(spec.paths)) {
    assert.doesNotMatch(route, /^\/v1\/(?:api\/(?:auth|partner|deposits)(?:\/|$)|checkout\/sessions\/by-token(?:\/|$))/);
  }
  for (const [route, method] of [
    ['/v1/api/routes', 'get'],
    ['/v1/api/integrator/float', 'get'],
    ['/v1/collections/markets', 'get'],
    ['/v1/collections/{market}/rails/{rail}', 'post'],
    ['/v1/collections/{id}/refund', 'post'],
    ['/v1/checkout/sessions', 'post'],
    ['/v1/checkout/sessions/{id}', 'get'],
  ]) {
    assert.ok(spec.paths[route]?.[method], method + ' ' + route);
  }
});

test('every API reference operation has a concise, distinct sidebar label', () => {
  const labels = JSON.parse(fs.readFileSync('lib/reference-sidebar-labels.json', 'utf8'));
  const catalog = JSON.parse(fs.readFileSync('lib/api-catalog.json', 'utf8'));
  const groupLabels = new Set();
  assert.equal(Object.keys(labels).length, catalog.length);
  for (const { slug, group } of catalog) {
    const label = labels[slug];
    assert.ok(label && label.length <= 24, slug + ' needs a short sidebar label');
    const key = group + '/' + label;
    assert.ok(!groupLabels.has(key), slug + ' has a duplicate label in ' + group);
    groupLabels.add(key);
  }
});

test('all authored internal links, illustrations, and legacy destinations resolve', () => {
  const docs = walk('content/docs').filter(f => /\.mdx?$/.test(f));
  const catalog = JSON.parse(fs.readFileSync('lib/api-catalog.json', 'utf8'));
  const routes = new Set(['/', '/reference', '/reference/checkout', '/reference/webhooks', '/llms.txt', '/openapi.json']);
  const publicAssets = new Set(walk('public').map(file => '/' + path.relative('public', file).split(path.sep).join('/')));
  for (const file of docs) routes.add('/docs' + file.slice('content/docs'.length).replace(/\.mdx?$/, '').replace(/\/index$/, ''));
  for (const op of catalog) routes.add('/reference/' + op.slug);
  for (const file of docs) {
    const source = fs.readFileSync(file, 'utf8');
    for (const [, image, label, target] of source.matchAll(/(!?)\[([^\]\n]*)\]\((\/[^)\s#]+)/g)) {
      if (image) {
        assert.ok(label.trim(), file + ' needs alt text for ' + target);
        assert.ok(publicAssets.has(target), file + ' embeds a missing image: ' + target);
      } else {
        assert.ok(routes.has(target), file + ' points to ' + target);
      }
    }
  }
  const redirects = JSON.parse(fs.readFileSync('lib/redirects.json', 'utf8'));
  for (const [from, to] of Object.entries(redirects)) assert.ok(routes.has(to), from + ' points to ' + to);
});

test('send authentication and idempotency match backend guards', () => {
  const spec = JSON.parse(fs.readFileSync('api-reference/openapi.json', 'utf8'));
  const quote = spec.paths['/v1/api/quotes'].post;
  const commit = spec.paths['/v1/api/transactions/commit'].post;
  const checkout = spec.paths['/v1/checkout/sessions'].post;
  assert.equal(spec.components.securitySchemes.integratorApiKey.name, 'X-EQX-API-Key');
  assert.deepEqual(quote.security, [{ integratorApiKey: [] }, { bearer: [] }]);
  assert.deepEqual(checkout.security, [{ bearer: [] }]);
  assert.ok(commit.parameters.some(parameter => parameter.name === 'Idempotency-Key' && parameter.required));
});

test('quote reference includes a realistic request and the documented response envelope', () => {
  const spec = JSON.parse(fs.readFileSync('api-reference/openapi.json', 'utf8'));
  const quote = spec.paths['/v1/api/quotes'].post;
  const request = quote.requestBody.content['application/json'].example;
  const response = quote.responses['201'].content['application/json'].example;
  assert.match(request.source_amount, /^\d+\.\d+$/);
  assert.equal(response.data.source_amount, request.source_amount);
  assert.equal(typeof response.data.quoted_payout_amount, 'string');
  assert.ok(response.data.expires_at);
});

test('the send routes reference includes a representative route response', () => {
  const spec = JSON.parse(fs.readFileSync('api-reference/openapi.json', 'utf8'));
  const response = spec.paths['/v1/api/routes'].get.responses['200'].content['application/json'];
  assert.equal(response.schema.properties.data.type, 'array');
  assert.ok(response.example.data.every(route => typeof route.enabled === 'boolean'));
  assert.equal(response.example.page.has_more, false);
});

test('the public contract does not publish an unverified sandbox server', () => {
  const source = fs.readFileSync('api-reference/openapi.json', 'utf8');
  assert.equal(fs.readFileSync('public/openapi.json', 'utf8'), source);
  assert.deepEqual(JSON.parse(source).servers, []);
  const quickstart = fs.readFileSync('content/docs/quickstart.mdx', 'utf8');
  assert.doesNotMatch(quickstart, /https?:\/\/sandbox\.api\.eqxpay\.io/);
  assert.match(quickstart, /EQX_API_BASE/);
});
