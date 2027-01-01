import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { BookOpen, Signal } from 'lucide-react';

export const communityUrl = 'https://discord.com/invite/kXC5jfWs2';

export function DiscordIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
      <path fillRule="evenodd" d="M5 4.5Q7 3.5 9 3l.7 1.5a16 16 0 0 1 4.6 0L15 3q2 .5 4 1.5 4 5.5 4 13-2 2-6 3l-1.3-2.1 2.1-1.1-.6-.5a13 13 0 0 1-10.4 0l-.6.5 2.1 1.1L7 20.5q-4-1-6-3 0-7.5 4-13ZM8 10a2 2.3 0 1 0 0 4.6A2 2.3 0 1 0 8 10Zm8 0a2 2.3 0 1 0 0 4.6A2 2.3 0 1 0 16 10Z" />
    </svg>
  );
}

export function docsOptions(label: string): BaseLayoutProps {
  return {
    nav: { title: <span className="eqx-sidebar-label">{label}</span> },
    links: [
      { text: 'Documentation', url: '/docs', icon: <BookOpen aria-hidden="true" />, active: 'nested-url', on: 'menu' },
      { text: 'Status', url: 'https://status.eqxpay.io', icon: <Signal aria-hidden="true" />, external: true, on: 'menu' },
      { text: 'Community', url: communityUrl, icon: <DiscordIcon />, external: true, on: 'menu' },
    ],
    searchToggle: { enabled: false },
    themeSwitch: { enabled: false },
  };
}
