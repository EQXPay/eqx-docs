import { docsLlms } from '@/lib/source';
import { textResponse, markdown } from '@/lib/markdown';
import catalog from '@/lib/api-catalog.json';
export const dynamic = 'force-static';
export async function GET() {
  const reference = await Promise.all(catalog.map(op => markdown('/reference/' + op.slug)));
  return textResponse((await docsLlms.full()) + '\n\n' + reference.join('\n\n'));
}
