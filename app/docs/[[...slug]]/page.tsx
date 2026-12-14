import { notFound } from 'next/navigation';
import { source } from '@/lib/source';
import { DocsBody, DocsDescription, DocsPage, DocsTitle, MarkdownCopyButton } from 'fumadocs-ui/layouts/docs/page';
import defaultComponents, { createRelativeLink } from 'fumadocs-ui/mdx';
type Props = { params: Promise<{ slug?: string[] }> };
export default async function Page({ params }: Props) {
  const page = source.getPage((await params).slug);
  if (!page) notFound();
  const Content = page.data.body;
  return <DocsPage toc={page.data.toc} full={page.data.full}>
    <DocsTitle>{page.data.title}</DocsTitle><DocsDescription>{page.data.description}</DocsDescription>
    <div className="mb-5"><MarkdownCopyButton markdownUrl={'/markdown' + page.url} /></div>
    <DocsBody><Content components={{ ...defaultComponents, a: createRelativeLink(source, page) }} /></DocsBody>
  </DocsPage>;
}
export const generateStaticParams = () => source.generateParams();
export async function generateMetadata({ params }: Props) {
  const page = source.getPage((await params).slug);
  return { title: page?.data.title, description: page?.data.description };
}
