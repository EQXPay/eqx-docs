/* Generate documentation from Nest Swagger metadata without starting application services. */
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { execFileSync } = require('node:child_process');
const core = path.resolve(process.env.EQX_CORE_PATH || '../eqx-core');
const req = createRequire(path.join(core, 'package.json'));
req('reflect-metadata');
req('ts-node').register({ project: path.join(core, 'tsconfig.json'), transpileOnly: true });
const config = JSON.parse(fs.readFileSync(path.join(core, 'tsconfig.json'), 'utf8'));
req('tsconfig-paths').register({ baseUrl: core, paths: config.compilerOptions.paths });
const { SwaggerScanner } = req(path.join(path.dirname(req.resolve('@nestjs/swagger')), 'swagger-scanner.js'));
const { GUARDS_METADATA } = req('@nestjs/common/constants');
const { REQUIRES_IDEMPOTENCY_KEY } = req(path.join(core, 'libs/shared/src/http/idempotency.decorator.ts'));
const { ApplicationConfig } = req(path.join(path.dirname(req.resolve('@nestjs/core')), 'application-config.js'));
const { buildSwaggerConfig, API_VERSION_PREFIX } = req(path.join(core, 'apps/api-gateway/src/bootstrap.ts'));
const { WebhookEventCatalog } = req(path.join(core, 'libs/shared/src/webhooks/webhook-event-catalog.ts'));
const scan = new SwaggerScanner();
scan.initializeSwaggerExplorer('express');
const appConfig = new ApplicationConfig();
const walk = dir => fs.readdirSync(dir, { withFileTypes:true }).flatMap(e => e.isDirectory() ? walk(path.join(dir,e.name)) : [path.join(dir,e.name)]);
const controllerFiles = walk(path.join(core,'libs/modules')).filter(f => f.endsWith('.controller.ts'));
const paths = [];
const metadata = new Map();
for (const file of controllerFiles) {
  for (const Controller of Object.values(req(file))) {
    if (typeof Controller !== 'function' || !Reflect.hasMetadata('path', Controller)) continue;
    const wrapper = { instance: Object.create(Controller.prototype), metatype: Controller };
    const classGuards = Reflect.getMetadata(GUARDS_METADATA, Controller) ?? [];
    for (const name of Object.getOwnPropertyNames(Controller.prototype)) {
      const handler = Controller.prototype[name];
      if (typeof handler !== 'function') continue;
      metadata.set(Controller.name + '_' + name, {
        guards: [...classGuards, ...(Reflect.getMetadata(GUARDS_METADATA, handler) ?? [])].map(guard => guard.name),
        idempotency: Reflect.getMetadata(REQUIRES_IDEMPOTENCY_KEY, handler) === true,
      });
    }
    paths.push(...scan.explorer.exploreController(wrapper, appConfig, { globalPrefix:API_VERSION_PREFIX, autoTagControllers:true }));
  }
}
const { paths: allPaths } = scan.transformer.normalizePaths(paths);
const methods = ['get','post','patch','put','delete'];
// These partner integrations use workspace JWTs in the current controllers.
// Publish only the merchant-facing operations specified for Receives and Hosted Checkout.
const documentedWorkspaceOperations = new Set([
  'GET /v1/collections/markets',
  'GET /v1/collections/{market}/rails',
  'GET /v1/collections/{market}/rails/{rail}',
  'POST /v1/collections/{market}/rails/{rail}',
  'GET /v1/collections',
  'GET /v1/collections/{id}',
  'POST /v1/collections/{id}/refund',
  'POST /v1/checkout/sessions',
  'GET /v1/checkout/sessions/{id}',
]);
const published = {};
for (const [url, item] of Object.entries(allPaths)) {
  if (/\/admin(?:\/|$)|\/risk\/|\/reconciliation\/|\/webhooks\//.test(url)) continue;
  if (/^\/v1\/(?:api\/(?:auth|partner|deposits)(?:\/|$)|checkout\/sessions\/by-token(?:\/|$))/.test(url)) continue;
  for (const method of methods) {
    const op = item[method];
    if (!op) continue;
    const allowed = op['x-eqx-audience']?.includes('integrator') ||
      documentedWorkspaceOperations.has(method.toUpperCase() + ' ' + url);
    const details = metadata.get(op.operationId);
    if (!allowed || details?.guards.includes('PlatformRolesGuard')) continue;
    if (details?.guards.includes('ApiKeyOrJwtAuthGuard')) {
      op.security = [{ integratorApiKey: [] }, { bearer: [] }];
    }
    if (details?.idempotency && !op.parameters?.some(parameter => parameter.name === 'Idempotency-Key')) {
      op.parameters = [...(op.parameters ?? []), {
        name: 'Idempotency-Key', in: 'header', required: true, schema: { type: 'string' },
        description: 'Use a unique key for this action. Reuse it with the same body when retrying.',
      }];
    }
    (published[url] ??= {})[method] = op;
  }
}
require('./contract-examples.cjs').addContractExamples(published);
const allSchemas = scan.explorer.getSchemas();
const schemas = {};
function includeUsedSchemas(node) {
  if (!node || typeof node !== 'object') return;
  const name = node.$ref?.split('#/components/schemas/')[1];
  if (name && !(name in schemas)) {
    if (!allSchemas[name]) throw new Error('Unresolved public schema: ' + name);
    schemas[name] = allSchemas[name];
    includeUsedSchemas(schemas[name]);
  }
  for (const value of Object.values(node)) includeUsedSchemas(value);
}
includeUsedSchemas(published);
const securitySchemes = {
  ...buildSwaggerConfig().components.securitySchemes,
  integratorApiKey: { type: 'apiKey', in: 'header', name: 'X-EQX-API-Key' },
};
const servers = [];
if (process.env.EQX_SANDBOX_API_BASE) {
  const sandbox = new URL(process.env.EQX_SANDBOX_API_BASE);
  if (sandbox.protocol !== 'https:' || sandbox.username || sandbox.password || sandbox.search || sandbox.hash) {
    throw new Error('EQX_SANDBOX_API_BASE must be an HTTPS base URL without credentials, query, or fragment.');
  }
  servers.push({ url: sandbox.href.replace(/\/+$/, ''), description: 'Sandbox' });
}
const document = { openapi:'3.0.0', ...buildSwaggerConfig(), paths:published, servers, components:{securitySchemes, schemas} };
document.info.description = 'Generated from the checked-out EQX controllers. API paths reflect this contract snapshot; product terminology follows specs-v2.';
document['x-eqx-generated'] = { source:'eqx-core controller Swagger metadata', commit:execFileSync('git',['-C',core,'rev-parse','HEAD'],{encoding:'utf8'}).trim(), prefix:API_VERSION_PREFIX };
fs.mkdirSync('api-reference',{recursive:true});
fs.writeFileSync('api-reference/openapi.json',JSON.stringify(document,null,2)+'\n');
fs.mkdirSync('public',{recursive:true});
fs.writeFileSync('public/openapi.json',JSON.stringify(document,null,2)+'\n');
fs.mkdirSync('webhooks',{recursive:true});
fs.writeFileSync('webhooks/events.json',JSON.stringify({events:WebhookEventCatalog},null,2)+'\n');
console.log(`Generated ${Object.keys(published).length} public paths from ${controllerFiles.length} controller files; ${WebhookEventCatalog.length} webhook events. No application services were started.`);
