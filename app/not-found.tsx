import Link from 'next/link';
export default function NotFound() {
  return <main className="mx-auto max-w-xl px-6 py-24"><p>404</p><h1 className="my-4 text-4xl font-semibold">Page not found</h1><p className="mb-8">The address may have changed.</p><Link className="cta-primary" href="/docs">Back to documentation</Link></main>;
}
