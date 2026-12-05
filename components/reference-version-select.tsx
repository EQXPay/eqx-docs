'use client';

import { useRouter } from 'next/navigation';

export function ReferenceVersionSelect({ current, options }: {
  current: string;
  options: { id: string; label: string; href: string }[];
}) {
  const router = useRouter();

  return (
    <label className="flex items-center justify-between gap-2 px-2 pb-2 text-sm font-medium">
      API version
      <select
        className="min-h-11 max-w-full rounded-lg border bg-fd-card px-2 text-sm text-fd-foreground"
        value={current}
        onChange={event => {
          const option = options.find(item => item.id === event.currentTarget.value);
          if (option) router.push(option.href);
        }}
      >
        {options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
      </select>
    </label>
  );
}
