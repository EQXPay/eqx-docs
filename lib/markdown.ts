import { docsLlms, source } from '@/lib/source';
import catalog from '@/lib/api-catalog.json';
import contract from '@/api-reference/openapi.json';

export async function markdown(pathname: string) {
  const guide = source.getPageByUrl(pathname);
  if (guide) return docsLlms.page(guide);
  const op = catalog.find(op => pathname === '/reference/' + op.slug);
  if (!op) return;
  const entry = contract.paths[op.path as keyof typeof contract.paths];
  const operation = (entry as Record<string, unknown>)[op.method];
  return '# ' + op.title + '\n\n' + op.method.toUpperCase() + ' ' + op.path + '\n\n' +
    '[Complete OpenAPI schema](/openapi.json)\n\n```json\n' + JSON.stringify(operation, null, 2) + '\n```\n';
}
export async function index() {
  return (await docsLlms.index()) + '\n\n## API reference\n' +
    catalog.map(op => '- [' + op.title + '](https://docs.eqxpay.io/markdown/reference/' + op.slug + ')').join('\n') + '\n';
}
export function textResponse(text: string, type = 'text/plain') {
  return new Response(text, { headers: { 'Content-Type': type + '; charset=utf-8' } });
}
