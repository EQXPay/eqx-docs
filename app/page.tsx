import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const sections = [
  {
    id: 'payments',
    title: 'Payment flows',
    links: [
      { title: 'Send money', text: 'Quote and track a local payout.', href: '/docs/guides/send-money' },
      { title: 'Receive payments', text: 'Accept local payments or use hosted checkout.', href: '/docs/guides/receive-money' },
      { title: 'Fund your workspace', text: 'Track stablecoin deposits and balances.', href: '/docs/guides/deposits' },
    ],
  },
  {
    id: 'integration',
    title: 'Integration essentials',
    links: [
      { title: 'Handle webhooks', text: 'Verify signatures and reconcile payments.', href: '/docs/operations/webhooks' },
      { title: 'Integration recipes', text: 'Follow an end-to-end sandbox workflow.', href: '/docs/recipes' },
      { title: 'Production checklist', text: 'Verify your integration before launch.', href: '/docs/operations/go-live' },
    ],
  },
];

export default function Home() {
  return <main className="portal" id="portal-main">
      <section className="portal-hero">
        <div className="portal-intro">
          <h1>Send and receive local payments</h1>
          <p>Fund your workspace with stablecoins, send local payouts, and accept payments through hosted checkout.</p>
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
      <div className="portal-directory">
        {sections.map(({ id, title, links }) => (
          <section key={id} aria-labelledby={id}>
            <h2 id={id}>{title}</h2>
            <ul>
              {links.map(({ href, title, text }) => (
                <li key={href}>
                  <Link href={href}>
                    <div><strong>{title}</strong><p>{text}</p></div>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <footer className="portal-footer"><img src="/brand/eqx-mono-wordmark.png" alt="EQX Pay" width="124" /><a href="mailto:support@eqx.com">Integration support</a><a href="https://status.eqxpay.io">Platform status</a></footer>
  </main>;
}
