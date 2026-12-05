import { findReferenceVersion, referenceVersions } from '@/lib/reference-versions';

export const generateStaticParams = () => referenceVersions.map(version => ({ version: version.id }));

export async function GET(_: Request, { params }: { params: Promise<{ version: string }> }) {
  const version = findReferenceVersion((await params).version);
  return version ? Response.json(version.contract) : new Response('API version not found', { status: 404 });
}
