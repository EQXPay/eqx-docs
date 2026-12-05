import { notFound, redirect } from 'next/navigation';
import { referenceSources } from '@/lib/source';
import { EndpointAddress, OpenAPIPage } from '@/components/api-page';
import { DocsBody, DocsPage, DocsTitle, MarkdownCopyButton } from 'fumadocs-ui/layouts/docs/page';
import { ReferenceLayout } from '@/components/reference-layout';
import { findReferenceVersion, latestReferenceVersion, referenceVersions, resolveReferenceOperation } from '@/lib/reference-versions';
type Props = { params: Promise<{ slug?: string[] }> };
export default async function Page({ params }: Props) {
  const { slug = [] } = await params;
  if (!slug.length) {
    redirect(`/reference/${latestReferenceVersion.id}/${latestReferenceVersion.firstSlug}`);
  }
  if (slug.length === 1) {
    const version = findReferenceVersion(slug[0]);
    if (version) redirect(`/reference/${version.id}/${version.firstSlug}`);
  }
  const resolved = resolveReferenceOperation(slug);
  if (!resolved) notFound();
  const { version, operation: endpoint, hasVersion } = resolved;
  if (!hasVersion) redirect(`/reference/${version.id}/${endpoint.slug}`);
  const page = referenceSources.get(version.id)?.getPage(endpoint.slug.split('/'));
  if (!page) notFound();
  const sandboxUrl = (version.contract.servers as { url: string }[] | undefined)?.[0]?.url;
  const description = endpoint.description === endpoint.method.toUpperCase() + ' ' + endpoint.path
    ? null
    : endpoint.description;
  const intro = (
    <header className="eqx-endpoint-intro not-prose">
      <div className="eqx-endpoint-title">
        <DocsTitle>{page.data.title}</DocsTitle>
        <MarkdownCopyButton markdownUrl={'/markdown' + page.url} />
      </div>
      <EndpointAddress method={endpoint.method} path={endpoint.path} />
      {description && <p>{description}</p>}
    </header>
  );
  return (
    <ReferenceLayout version={version} operationSlug={endpoint.slug}>
      <DocsPage full className="eqx-reference-page">
        <DocsBody>
          <OpenAPIPage
            {...page.data.getOpenAPIPageProps()}
            intro={intro}
            sandboxUrl={sandboxUrl}
            payload={{ bundled: page.data.getSchema().bundled }}
            showTitle={false}
            showDescription={false}
          />
        </DocsBody>
      </DocsPage>
    </ReferenceLayout>
  );
}
export const generateStaticParams = () => [
  { slug: [] },
  ...referenceVersions.flatMap(version => [
    { slug: [version.id] },
    ...version.catalog.map(operation => ({ slug: [version.id, ...operation.slug.split('/')] })),
  ]),
];
export async function generateMetadata({ params }: Props) {
  return { title: resolveReferenceOperation((await params).slug ?? [])?.operation.title ?? 'API reference' };
}
