import type { Metadata } from 'next';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { PortalHeader } from '@/components/portal-header';
import { DocsSearchDialog } from '@/components/search-dialog';
import './global.css';
export const metadata: Metadata = {
  metadataBase: new URL('https://docs.eqxpay.io'),
  title: { default: 'EQX Pay Developer Documentation', template: '%s | EQX Pay' },
  description: 'Build with the EQX Pay API. Integrate sends, receives, and stablecoin funding.',
  icons: '/brand/eqx-mono-symbol.png',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><RootProvider theme={{ defaultTheme: 'light' }} search={{ SearchDialog: DocsSearchDialog }}><PortalHeader />{children}</RootProvider></body></html>;
}
