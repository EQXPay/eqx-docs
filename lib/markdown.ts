import { docsLlms, source } from '@/lib/source';
import { referenceVersions, resolveReferenceOperation } from '@/lib/reference-versions';

export async function markdown(pathname: string) {
  const guide = source.getPageByUrl(pathname);
  if (guide) return docsLlms.page(guide);
  if (!pathname.startsWith('/reference/')) return;
  const resolved = resolveReferenceOperation(pathname.slice('/reference/'.length).split('/'));
  if (!resolved) return;
  const { version, operation: op } = resolved;
  const entry = version.contract.paths?.[op.path];
  const operation = (entry as Record<string, unknown> | undefined)?.[op.method];
  return '# ' + op.title + '\n\n' + op.method.toUpperCase() + ' ' + op.path + '\n\n' +
    '[Complete OpenAPI schema](/openapi/' + version.id + ')\n\n```json\n' +
    JSON.stringify(operation, null, 2) + '\n```\n';
}
export async function index() {
  return (await docsLlms.index()) + '\n\n## API reference\n' +
    referenceVersions.map(version => '\n### ' + version.id + '\n' +
      version.catalog.map(op => `- [${op.title}](https://docs.eqxpay.io/markdown/reference/${version.id}/${op.slug})`).join('\n'),
    ).join('\n') + '\n';
}
export function textResponse(text: string, type = 'text/plain') {
  return new Response(text, { headers: { 'Content-Type': type + '; charset=utf-8' } });
}
