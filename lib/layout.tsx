import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

export function docsOptions(label: string): BaseLayoutProps {
  return {
    nav: { title: <span className="eqx-sidebar-label">{label}</span> },
    searchToggle: { enabled: false },
    themeSwitch: { enabled: false },
  };
}
