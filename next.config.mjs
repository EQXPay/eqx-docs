import { createMDX } from 'fumadocs-mdx/next';
import redirects from './lib/redirects.json' with { type: 'json' };
export default createMDX()({
  reactStrictMode: true,
  devIndicators: false,
  agentRules: false,
  turbopack: { root: new URL(".", import.meta.url).pathname },
  async redirects() {
    return Object.entries(redirects).map(([source, destination]) => ({ source, destination, permanent: true }));
  },
});
