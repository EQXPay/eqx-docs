import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ReceiveVisual, SendVisual, WebhookVisual } from '@/components/home-visuals';
import { communityUrl, DiscordIcon } from '@/lib/layout';

const features = [
  {
    id: 'send',
    title: 'Send money',
    text: 'Quote a stablecoin amount, commit it, and EQX pays your recipient in local currency. Track each send until it completes.',
    links: [
      { title: 'Send money guide', href: '/docs/guides/send-money' },
      { title: 'Make a first send', href: '/docs/recipes/first-send' },
    ],
    visual: <SendVisual />,
  },
  {
    id: 'receive',
    title: 'Receive payments',
    text: 'Collect local payments through the API with your own form, or redirect customers to a checkout page that EQX hosts.',
    links: [
      { title: 'Receive payments guide', href: '/docs/guides/receive-money' },
      { title: 'Use hosted checkout', href: '/docs/guides/checkout' },
    ],
    visual: <ReceiveVisual />,
  },
  {
    id: 'webhooks',
    title: 'Handle webhooks',
    text: 'EQX posts an event to your server when a payment changes state. Verify the signature, then reconcile against the API.',
    links: [
      { title: 'Webhook guide', href: '/docs/operations/webhooks' },
      { title: 'Event catalog', href: '/docs/operations/events' },
    ],
    visual: <WebhookVisual />,
  },
];

const nextSteps = [
  { title: 'Fund your workspace', text: 'Track stablecoin deposits and balances.', href: '/docs/guides/deposits' },
  { title: 'Integration recipes', text: 'Follow an end-to-end sandbox workflow.', href: '/docs/recipes' },
  { title: 'Production checklist', text: 'Verify your integration before launch.', href: '/docs/operations/go-live' },
];

export default function Home() {
  return <main className="portal" id="portal-main">
      <section className="portal-hero">
        <div className="portal-intro">
          <h1>Stablecoin and local payments in one API</h1>
          <p>Build with EQX Pay to collect local payments, convert funds, and pay out to bank accounts and mobile money.</p>
          <div className="portal-actions">
            <Link className="cta-primary" href="/docs/quickstart">Start building <ArrowRight size={17} /></Link>
            <Link className="cta-secondary" href="/reference">API reference</Link>
          </div>
        </div>
        <Image
          className="portal-hero-art"
          src="/illustrations/payments-home.webp"
          alt="Coral payment path connecting stacked tokens to a settlement tile"
          width={1536}
          height={1024}
          sizes="(max-width: 720px) calc(100vw - 32px), (max-width: 1240px) 48vw, 590px"
          preload
        />
      </section>
      <div className="home-features">
        {features.map(({ id, title, text, links, visual }) => (
          <section key={id} className="home-feature" aria-labelledby={id}>
            <div className="home-feature-copy">
              <h2 id={id}>{title}</h2>
              <p>{text}</p>
              <ul>
                {links.map(({ title, href }) => (
                  <li key={href}><Link href={href}>{title} <ArrowRight size={16} aria-hidden="true" /></Link></li>
                ))}
              </ul>
            </div>
            {visual}
          </section>
        ))}
      </div>
      <nav className="home-next" aria-label="Next steps">
        {nextSteps.map(({ title, text, href }) => (
          <Link key={href} href={href}><strong>{title}</strong><span>{text}</span></Link>
        ))}
      </nav>
      <footer className="portal-footer">
        <img src="/brand/eqx-mono-wordmark.png" alt="EQX Pay" width="124" />
        <div className="portal-footer-links">
          <a href="mailto:support@eqx.com">Integration support</a>
          <a href="https://status.eqxpay.io">Platform status</a>
          <a href={communityUrl} target="_blank" rel="noreferrer"><DiscordIcon /> Discord community</a>
        </div>
      </footer>
  </main>;
}
