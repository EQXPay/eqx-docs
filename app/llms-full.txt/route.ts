import { docsLlms } from '@/lib/source';
import { textResponse, markdown } from '@/lib/markdown';
import { referenceVersions } from '@/lib/reference-versions';
export const dynamic = 'force-static';
export async function GET() {
  const reference = await Promise.all(referenceVersions.flatMap(version =>
    version.catalog.map(op => markdown(`/reference/${version.id}/${op.slug}`)),
  ));
  return textResponse((await docsLlms.full()) + '\n\n' + reference.join('\n\n'));
}
