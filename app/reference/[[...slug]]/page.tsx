import { notFound, redirect } from 'next/navigation';
import { flattenTree } from 'fumadocs-core/page-tree';
import { reference } from '@/lib/source';
import { OpenAPIPage } from '@/components/api-page';
import { DocsBody, DocsPage, DocsTitle, MarkdownCopyButton } from 'fumadocs-ui/layouts/docs/page';
import catalog from '@/lib/api-catalog.json';
import contract from '@/api-reference/openapi.json';
type Props = { params: Promise<{ slug?: string[] }> };
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!slug?.length) {
    const firstEndpoint = flattenTree(reference.pageTree.children)[0];
    if (!firstEndpoint) notFound();
    redirect(firstEndpoint.url);
  }
  const page = reference.getPage(slug);
  const endpoint = catalog.find(operation => operation.slug === slug.join('/'));
  if (!page || !endpoint) notFound();
  const sandboxUrl = (contract.servers as { url: string }[])[0]?.url;
  const requestUrl = (sandboxUrl ?? '') + endpoint.path;
  const description = endpoint.description === endpoint.method.toUpperCase() + ' ' + endpoint.path
    ? null
    : endpoint.description;
  const intro = (
    <header className="eqx-endpoint-intro not-prose">
      <div className="eqx-endpoint-title">
        <DocsTitle>{page.data.title}</DocsTitle>
        <MarkdownCopyButton markdownUrl={'/markdown' + page.url} />
      </div>
      <div className="eqx-endpoint-address" role="group" aria-label="Endpoint address">
        <span className="eqx-http-method" data-method={endpoint.method}>{endpoint.method.toUpperCase()}</span>
        <code>{requestUrl}</code>
      </div>
      {description && <p>{description}</p>}
    </header>
  );
  return (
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
  );
}
export const generateStaticParams = () => [{ slug: [] }, ...reference.generateParams()];
export async function generateMetadata({ params }: Props) {
  return { title: reference.getPage((await params).slug)?.data.title ?? 'API reference' };
}
