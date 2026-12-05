import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { KeyRound, Webhook } from 'lucide-react';
import Link from 'next/link';
import { docsOptions } from '@/lib/layout';
import { reference } from '@/lib/source';

const resourceLink = 'flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <DocsLayout
      {...docsOptions('Endpoints')}
      tree={reference.pageTree}
      sidebar={{
        banner: (
          <div>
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
