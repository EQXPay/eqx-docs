const fs = require('node:fs');
const document = JSON.parse(fs.readFileSync('api-reference/openapi.json', 'utf8'));
const labels = { Offramp: 'Sends', Beneficiaries: 'Recipients', Collections: 'Receives', 'Collections Discovery': 'Receives' };
const titles = {
  RetailOfframpController_createQuote: 'Create a quote',
  RetailOfframpController_commitTransaction: 'Commit a send',
  RetailOfframpController_getRoutes: 'List send routes',
  RetailOfframpController_getTransactionDetail: 'Get a send',
  RetailOfframpController_listTransactions: 'List sends',
  CollectionsController_createCollection: 'Create a receive',
  CollectionsController_getCollection: 'Get a receive',
  CollectionsController_listCollections: 'List receives',
  BeneficiaryController_createBeneficiary: 'Create a recipient',
};
const slugify = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const catalog = [];
for (const [path, pathItem] of Object.entries(document.paths)) {
  for (const method of ['get', 'post', 'patch', 'put', 'delete']) {
    const operation = pathItem[method];
    if (!operation) continue;
    const tag = operation.tags?.[0] ?? 'Other';
    const label = labels[tag] ?? tag;
    const group = slugify(label);
    const slug = group + '/' + slugify(operation.operationId.split('_').at(-1));
    catalog.push({
      path, method, title: titles[operation.operationId] ?? operation.summary ?? operation.operationId,
      slug, label, group, description: operation.description || method.toUpperCase() + ' ' + path,
    });
  }
}
const slugs = new Set(catalog.map(operation => operation.slug));
if (slugs.size !== catalog.length) throw new Error('Multiple operations have the same reference URL');
fs.writeFileSync('lib/api-catalog.json', JSON.stringify(catalog, null, 2) + '\n');
