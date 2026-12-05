import Link from 'next/link';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import labels from '@/lib/reference-sidebar-labels.json';
import { ReferenceLayout } from '@/components/reference-layout';
import { latestReferenceVersion } from '@/lib/reference-versions';

export const metadata = { title: 'Hosted Checkout API' };

const checkoutOperations = latestReferenceVersion.catalog.filter(operation => operation.group === 'checkout');

export default function CheckoutReferencePage() {
  return (
    <ReferenceLayout>
      <DocsPage>
        <DocsTitle>Hosted Checkout API</DocsTitle>
        <DocsDescription>Create a payment session on your server and check its outcome after the customer returns.</DocsDescription>
        <DocsBody>
          <p>Use a <Link href="/docs/authentication#workspace-access-token">workspace access token</Link> for both operations.</p>
          <ul aria-label="Checkout endpoints">
            {checkoutOperations.map(operation => (
              <li key={operation.slug}>
                <Link href={`/reference/${latestReferenceVersion.id}/${operation.slug}`}>{labels[operation.slug as keyof typeof labels] ?? operation.title}</Link>
                {' '}<code>{operation.method.toUpperCase()} {operation.path}</code>
              </li>
            ))}
          </ul>
          <p>See the <Link href="/docs/guides/checkout">Hosted Checkout guide</Link> for the session and redirect flow.</p>
        </DocsBody>
      </DocsPage>
    </ReferenceLayout>
  );
}
