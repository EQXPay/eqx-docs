import { defineDocs } from 'fumadocs-mdx/macro';
import { createElement, Fragment } from 'react';
import type { Folder } from 'fumadocs-core/page-tree';
import { loader, llms } from 'fumadocs-core/source';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { createOpenAPI } from 'fumadocs-openapi/server';
import sidebarLabels from './reference-sidebar-labels.json';
import { webhookOperations } from './webhook-operations';
import { referenceVersions } from './reference-versions';

const guides = defineDocs({
  dir: 'content/docs',
  docs: { schema: pageSchema, postprocess: { includeProcessedMarkdown: true } },
  meta: { schema: metaSchema },
});
export const source = loader({ baseUrl: '/docs', source: guides.toFumadocsSource() });
const webhookFolder: Folder = {
  type: 'folder',
  name: 'Webhooks',
  defaultOpen: true,
  children: webhookOperations.map(({ id, name, method }) => ({
    type: 'page',
    name: createElement(
      Fragment,
      null,
      name,
      ' ',
      createElement('span', { className: 'ms-auto font-mono text-nowrap text-fd-muted-foreground' }, method),
    ),
    url: '/reference/webhooks#' + id,
  })),
};
async function loadReference(version: typeof referenceVersions[number]) {
  const openapi = createOpenAPI({ input: { [version.id]: version.contract } });
  const baseUrl = '/reference/' + version.id;
  const firstReferenceUrl = baseUrl + '/' + version.firstSlug;
  const referenceLabels = new Map(Object.entries(sidebarLabels).map(([slug, label]) => [baseUrl + '/' + slug, label]));

  return loader({
    baseUrl,
    source: await openapi.staticSource({
      per: "custom",
      toPages(builder) {
        const groups = Object.groupBy(version.catalog, op => op.group);
        for (const [group, operations] of Object.entries(groups)) {
          if (!operations) continue;
          builder.create({
            type: 'group', schemaId: builder.id, path: group,
            info: { title: operations[0].label },
            entries: operations.map(op => ({
              type: 'operation', schemaId: builder.id, path: op.slug,
              info: { title: op.title, description: op.description },
              item: { path: op.path, method: op.method as 'get' | 'post' | 'patch' | 'delete' | 'put' },
            })),
          });
        }
      },
    }),
    plugins: [
      {
        name: 'eqx:reference-sidebar-labels',
        enforce: 'pre',
        transformPageTree: {
          file(node) {
            return { ...node, name: referenceLabels.get(node.url) ?? node.name };
          },
          folder(node, folderPath) {
            if (folderPath !== 'checkout') return node;
            return {
              ...node,
              children: [
                { type: 'page', name: 'Checkout overview', url: '/reference/checkout' },
                ...node.children,
              ],
            };
          },
          root(node) {
            const group = node.children.find(child =>
              child.type === 'folder' && child.children.some(item => item.type === 'page' && item.url === firstReferenceUrl),
            );
            if (group?.type !== 'folder') return { ...node, children: [...node.children, webhookFolder] };
            const first = group.children.find(item => item.type === 'page' && item.url === firstReferenceUrl);
            if (!first) return { ...node, children: [...node.children, webhookFolder] };
            return {
              ...node,
              children: [
                { ...group, children: [first, ...group.children.filter(item => item !== first)] },
                webhookFolder,
                ...node.children.filter(child => child !== group),
              ],
            };
          },
        },
      },
      openapi.loaderPlugin(),
    ],
  });
}

export const referenceSources = new Map(await Promise.all(
  referenceVersions.map(async version => [version.id, await loadReference(version)] as const),
));
export const docsLlms = llms(source, {
  renderUrl: page => "https://docs.eqxpay.io/markdown" + page.url,
  renderPage: async page => '# ' + page.data.title + '\n\n' + await page.data.getText('processed'),
});
