import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { KeyRound, Webhook } from 'lucide-react';
import Link from 'next/link';
import { docsOptions } from '@/lib/layout';
import { referenceSources } from '@/lib/source';
import { latestReferenceVersion, referenceVersions } from '@/lib/reference-versions';
import { versionDestination } from '@/lib/reference-routing';
import { ReferenceVersionSelect } from './reference-version-select';

const resourceLink = 'flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground';

export function ReferenceLayout({ children, version = latestReferenceVersion, operationSlug = '' }: {
  children: React.ReactNode;
  version?: typeof latestReferenceVersion;
  operationSlug?: string;
}) {
  const reference = referenceSources.get(version.id)!;
  const options = referenceVersions.map(item => ({
    id: item.id,
    label: item.status === 'deprecated' ? item.id + ' (Deprecated)' : item.id,
    href: versionDestination({ ...item, slugs: item.catalog.map(operation => operation.slug) }, operationSlug),
  }));
  return (
    <DocsLayout
      {...docsOptions('Endpoints')}
      tree={reference.pageTree}
      sidebar={{
        banner: (
          <div>
            <ReferenceVersionSelect current={version.id} options={options} />
            {version.status === 'deprecated' && version.migrationGuide && (
              <Link href={version.migrationGuide} className={resourceLink}>Migration guide</Link>
            )}
            <Link href="/docs/authentication" className={resourceLink}>
              <KeyRound size={16} aria-hidden="true" />
              Authentication
            </Link>
            <Link href="/docs/operations/webhooks" className={resourceLink}>
              <Webhook size={16} aria-hidden="true" />
              Webhook setup
            </Link>
          </div>
        ),
      }}
    >
      {children}
    </DocsLayout>
  );
}
