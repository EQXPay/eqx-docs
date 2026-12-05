import Link from 'next/link';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { completedPayoutDelivery, webhookEvents } from '@/lib/webhook-events';
import { webhookOperations } from '@/lib/webhook-operations';
import { ReferenceLayout } from '@/components/reference-layout';

export const metadata = { title: 'Webhook API' };

const deliveryFields = [
  { name: 'event', type: 'string', description: 'Event name. Also sent in the X-EQX-Event header.' },
  { name: 'entity_table', type: 'string', description: 'Source entity type.' },
  { name: 'entity_id', type: 'string', description: 'Identifier of the resource that produced the event.' },
  { name: 'payload', type: 'object | null', description: 'Event-specific data. See the field tables for each event.' },
  { name: 'attempt_number', type: 'integer', description: 'Delivery attempt, starting at 1. This changes on retries.' },
  { name: 'request_id', type: 'string | null', description: 'ID of the originating request, when available.' },
  { name: 'correlation_id', type: 'string | null', description: 'Correlation ID for related activity, when available.' },
];

const eventGroups = [
  { id: 'active-events', status: 'active', label: 'Active events' },
  { id: 'planned-events', status: 'planned', label: 'Planned events' },
].map(group => ({ ...group, events: webhookEvents.filter(event => event.status === group.status) }));

const contents = [
  { depth: 2, title: 'Subscription operations', url: '#subscription-operations' },
  { depth: 2, title: 'Delivery payload', url: '#delivery-payload' },
  ...eventGroups.flatMap(group => [
    { depth: 2, title: group.label, url: '#' + group.id },
    ...group.events.map(event => ({ depth: 3, title: event.event, url: '#' + event.anchor })),
  ]),
];

function PayloadFields({ label, fields }: {
  label: string;
  fields: { name: string; type: string; description: string; nullable?: boolean }[];
}) {
  return (
    <div className="overflow-x-auto">
      <table aria-label={label}>
        <thead><tr><th scope="col">Field</th><th scope="col">Type</th><th scope="col">Description</th></tr></thead>
        <tbody>
          {fields.map(field => (
            <tr key={field.name}>
              <th scope="row"><code className="break-all">{field.name}</code></th>
              <td><code>{field.type}{field.nullable ? ' | null' : ''}</code></td>
              <td>{field.description.split(/(`[^`]+`)/g).map((part, index) =>
                index % 2 === 0 ? part : <code key={index}>{part.slice(1, -1)}</code>,
              )}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const sectionOffset = 'scroll-mt-[calc(var(--fd-banner-height)+1rem)]';

export default function WebhookReferencePage() {
  return <ReferenceLayout><WebhookReference /></ReferenceLayout>;
}

function WebhookReference() {
  return (
    <DocsPage toc={contents}>
      <DocsTitle>Webhook API</DocsTitle>
      <DocsDescription>Webhook subscription availability, delivery fields, and event payloads.</DocsDescription>
      <DocsBody>
        <p>See <Link href="/docs/operations/webhooks">Webhook setup</Link> for configuration and signature verification. The <Link href="/docs/operations/events">event catalog</Link> links to each payload.</p>
        <h2 id="subscription-operations" className={sectionOffset}>Subscription operations</h2>
        <p>The developer API currently has no public webhook management routes. The methods below describe the requested operations.</p>
        <div className="overflow-x-auto">
          <table aria-label="Webhook subscription operations">
            <thead>
              <tr>
                <th scope="col">Operation</th>
                <th scope="col">Method</th>
                <th scope="col">Availability</th>
              </tr>
            </thead>
            <tbody>
              {webhookOperations.map(({ id, name, method, description }) => (
                <tr key={id} id={id} className={sectionOffset}>
                  <th scope="row">{name}<br /><span className="font-normal text-fd-muted-foreground">{description}</span></th>
                  <td><code>{method}</code></td>
                  <td>Unavailable</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h2 id="delivery-payload" className={sectionOffset}>Delivery payload</h2>
        <p>EQX sends a <code>POST</code> with <code>Content-Type: application/json</code> to your configured webhook URL. Verify <code>X-EQX-Signature</code> against the raw request body before parsing it. Return a 2xx status after durably accepting the delivery.</p>
        <PayloadFields label="Webhook delivery envelope" fields={deliveryFields} />
        <p>The examples use illustrative IDs and values.</p>
        <CodeBlock title="Example delivery"><Pre><code>{JSON.stringify(completedPayoutDelivery, null, 2)}</code></Pre></CodeBlock>
        {eventGroups.map(group => (
          <section key={group.id} aria-labelledby={group.id}>
            <h2 id={group.id} className={sectionOffset}>{group.label}</h2>
            {group.status === 'planned' && <p>These payloads describe planned events. Use active events in your integration.</p>}
            {group.events.map(event => (
              <section key={event.event} aria-labelledby={event.anchor}>
                <h3 id={event.anchor} className={`${sectionOffset} wrap-anywhere`}>{event.event}</h3>
                <p><strong>{event.status === 'active' ? 'Active' : 'Planned'}</strong> · {event.summary}</p>
                <p>{event.description}</p>
                <PayloadFields label={event.event + ' payload fields'} fields={event.payload} />
                {event.example && <CodeBlock title="Example payload"><Pre><code>{JSON.stringify(event.example, null, 2)}</code></Pre></CodeBlock>}
              </section>
            ))}
          </section>
        ))}
      </DocsBody>
    </DocsPage>
  );
}
