import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { docsOptions } from '@/lib/layout';
import { source } from '@/lib/source';
export default function Layout({ children }: { children: React.ReactNode }) {
  return <DocsLayout {...docsOptions("On this site")} tree={source.pageTree}>{children}</DocsLayout>;
}
